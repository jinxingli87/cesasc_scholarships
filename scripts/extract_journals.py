"""Extract scholarship awardees and committee members from CESASC journals.

The pipeline runs in three phases:

1. Per-PDF text extraction (pdfplumber) and section detection. We label each
   page as belonging to one of the programs (cesasc/lisa-lu/jhj/gog/steam/
   ai-challenge) and one of the kinds (awardees/committee).
2. Per-section parsing. We use a set of heuristics to pull out awardee records
   (name, level, affiliation, optional bio) from the section text. Reviewer
   parsing is similar but simpler.
3. Aggregation. We dedupe reviewers across years (per program) and write
   `web/data/awardees.json` + `web/data/reviewers.json`.

For each input PDF, the script also writes a verbatim section dump under
`extracted/<year>/<slug>.txt` so the data can be manually validated.

Years that contain no extractable text (e.g. 2015) are skipped automatically.

Usage:
    python3 scripts/extract_journals.py
    python3 scripts/extract_journals.py --pdf data/journals/CESASC_2026_Journal_v4.pdf
"""
from __future__ import annotations

import argparse
import dataclasses
import json
import re
import sys
import unicodedata
from collections import defaultdict
from pathlib import Path
from typing import Iterable

import pdfplumber
from slugify import slugify


PROGRAMS = ("cesasc", "lisa-lu", "jhj", "gog", "steam", "ai-challenge")


# ---------------------------------------------------------------------------
# Section detection
# ---------------------------------------------------------------------------

# Section headers MUST start with a 4-digit year (20XX) so we don't catch
# stray paragraph mentions of "Lisa Lu" or "JHJ" elsewhere in the journal.
YEAR_RE = r"(?:19|20)\d{2}"

SECTION_PATTERNS: list[tuple[re.Pattern[str], str, str]] = [
    # Lisa Lu (must be checked BEFORE generic CESASC because Lisa Lu sections
    # are sometimes printed as "2024 Lisa Lu Foundation Scholarship Recipients")
    (re.compile(rf"^{YEAR_RE}\s+Lisa\s*Lu\b.*\bCommittee\b", re.I), "lisa-lu", "committee"),
    (re.compile(rf"^{YEAR_RE}\s+Lisa\s*Lu\b.*(Recipients?|Awardees?|Winners?)\b", re.I), "lisa-lu", "awardees"),

    (re.compile(rf"^{YEAR_RE}\s+(?:Ying\s*Zhan\s+)?GOG\b.*\bCommittee\b", re.I), "gog", "committee"),
    (re.compile(rf"^{YEAR_RE}\s+(?:Ying\s*Zhan\s+)?GOG\b.*(Recipients?|Awardees?|Winners?|Scholarship)\b", re.I), "gog", "awardees"),
    (re.compile(rf"^{YEAR_RE}\s+(?:Ying\s*Zhan\s+)?GOG\s+Scholarship\b", re.I), "gog", "awardees"),

    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?AI\s*Challenge\b.*\bCommittee\b", re.I), "ai-challenge", "committee"),
    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?AI\s*Challenge\b.*(Recipients?|Winners?|Awardees?|Results?)\b", re.I), "ai-challenge", "awardees"),
    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?AI\s*Challenge\b", re.I), "ai-challenge", "awardees"),

    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?STEAM\b.*\bCommittee\b", re.I), "steam", "committee"),
    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?STEAM\b.*Essay\b.*(Recipients?|Winners?|Awardees?|Results?)\b", re.I), "steam", "awardees"),
    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?STEAM\s*Essay\b", re.I), "steam", "awardees"),

    # JHJ / JHT / Jonathan H. Jiang Prize
    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?(?:JHJ|JHT|Jonathan\s*H\.?\s*Jiang)\b.*\bCommittee\b", re.I), "jhj", "committee"),
    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?(?:JHJ|JHT|Jonathan\s*H\.?\s*Jiang)\b.*\bPrize\b.*(Recipients?|Awardees?|Winners?)\b", re.I), "jhj", "awardees"),
    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?(?:JHJ|JHT|Jonathan\s*H\.?\s*Jiang)\b.*\bScholarship\b.*(Recipients?|Awardees?|Winners?)\b", re.I), "jhj", "awardees"),
    (re.compile(rf"^{YEAR_RE}\s+(?:CESASC\s+)?(?:JHJ|JHT|Jonathan\s*H\.?\s*Jiang)\s+Prize\b", re.I), "jhj", "awardees"),

    # Generic CESASC scholarship — last so more specific patterns win first.
    (re.compile(rf"^{YEAR_RE}\s+CESASC\s+Scholarship\b.*\bCommittee\b", re.I), "cesasc", "committee"),
    (re.compile(rf"^{YEAR_RE}\s+CESASC\s+Scholarship\s+Selection\s+Committee\b", re.I), "cesasc", "committee"),
    (re.compile(rf"^{YEAR_RE}\s+CESASC\s+Scholarship\b.*(Recipients?|Awardees?|Winners?)\b", re.I), "cesasc", "awardees"),
]


def detect_section(line: str) -> tuple[str, str] | None:
    """Return (program, kind) for a line that looks like a section header.

    Lines should be pre-stripped of leading whitespace by the caller.
    """
    for pat, program, kind in SECTION_PATTERNS:
        if pat.search(line):
            return program, kind
    return None


# Lines that strongly suggest we've left a program section. When we see one of
# these we clear the current program section and stop carrying forward.
STOP_PATTERNS = [
    re.compile(r"^CESASC\s+Former\s+Presidents", re.I),
    re.compile(r"^CESASC\s+Lifetime\s+Members", re.I),
    re.compile(r"^CESASC\s+Officers\s+and\s+Directors", re.I),
    re.compile(r"^CESASC.*Convention\s+Keynote", re.I),
    re.compile(r"^CESASC\s+Former\s+Achievement", re.I),
    re.compile(r"^Photo\s+Recaptures", re.I),
    re.compile(r"^ACKNOWLEDG", re.I),
    re.compile(r"^SPONSORS\b", re.I),
    re.compile(r"^Friends.*Supporters\s+of\s+CESASC", re.I),
    re.compile(r"^WELCOME\s+MESSAGE", re.I),
    re.compile(r"^Message\s+from\s+", re.I),
    re.compile(r"^Spotlight\s+of\s+Distinguished", re.I),
    re.compile(r"^In\s+Loving\s+Memory", re.I),
    re.compile(r"^Tech\s+Salon\s+Program", re.I),
    re.compile(r"^Convention\s+(Gala|Daytime)\s+Program", re.I),
    re.compile(r"^The\s+CESASC\s+Anthem", re.I),
    re.compile(r"^Mission\s+Statement", re.I),
    re.compile(r"^Chinese-?American\s+Engineers", re.I),
    re.compile(r"^[A-Z][\w\s\-,]*Achievement\s+Award\s+Recipient", re.I),
    re.compile(r"^[A-Z][\w\s\-,]*Service\s+Award\s+Recipient", re.I),
    re.compile(r"^[A-Z][\w\s\-,]*Appreciation\s+Award\s+Recipient", re.I),
    re.compile(r"^Lifetime\s+Achievement\s+Award", re.I),
    re.compile(r"^History\s+and\s+Mission", re.I),
]


def is_stop_marker(line: str) -> bool:
    return any(p.search(line) for p in STOP_PATTERNS)


# ---------------------------------------------------------------------------
# Year detection (from filename + line content)
# ---------------------------------------------------------------------------

FILENAME_YEAR = re.compile(r"CESASC[_ ](\d{4})", re.I)


def year_from_filename(path: Path) -> int | None:
    m = FILENAME_YEAR.search(path.name)
    if m:
        return int(m.group(1))
    return None


# ---------------------------------------------------------------------------
# Awardee parsing
# ---------------------------------------------------------------------------

# Heuristic: a name line typically has one or more capitalized English tokens,
# optionally followed by Chinese characters in parentheses or as a postfix,
# optionally followed by a comma and role/level/year.

# A line counts as "looks like a name line" if:
#  - has at least one capitalized English word
#  - is short (< 110 chars)
#  - is NOT in upper-case (which suggests headers)

CAPS_LINE = re.compile(r"^[A-Z][A-Z0-9\W ]+$")
HAS_NAME_TOKEN = re.compile(r"\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+")
CN_RE = re.compile(r"[\u4e00-\u9fff]+")
SPLIT_NAMES = re.compile(r"[,，；;|·]+| and | & | with ")
NAME_PROBE = re.compile(
    r"^\s*(?:Mr\.?|Ms\.?|Dr\.?|Prof\.?)?\s*"
    r"([A-Z][\w\.\-']+(?:[\s\-][A-Z][\w\.\-']+){0,3})"
    r"\s*(?:\(([^)]+)\))?"
    r"\s*([\u4e00-\u9fff]+)?"
)

# A "level" keyword means the line is highly likely an awardee header.
LEVEL_RE = re.compile(
    r"\b("
    r"Ph\.?\s*D\.?|"
    r"M\.?\s*S\.?|"
    r"B\.?\s*S\.?|"
    r"M\.?A\.?|"
    r"M\.?F\.?A\.?|"
    r"M\.?B\.?A\.?|"
    r"Undergraduate|Undergrad|"
    r"Graduate|Grad\.|"
    r"Master(?:'s)?|"
    r"Doctor(?:al|ate)?|"
    r"Senior|Junior|Sophomore|Freshman|"
    r"Postdoc(?:toral)?|"
    r"Candidate|"
    r"Student|Scholar|"
    r"\d{1,2}(?:st|nd|rd|th)\s*Grade|"
    r"High\s*School|"
    r"Middle\s*School|"
    r"Elementary|"
    r"K-?12|"
    r"\d+yr|\d+\s*years?\s*old|"
    r"Researcher"
    r")\b",
    re.I,
)

# Words that are NOT names (used to exclude common false positives).
NOT_A_NAME = {
    "department", "school", "college", "university", "institute",
    "engineering", "science", "studies", "biology", "chemistry", "physics",
    "mathematics", "computer", "electrical", "mechanical", "civil",
    "his", "her", "she", "he", "they", "this", "those", "these",
    "with", "from", "after", "before", "previously", "received",
    "vice", "president", "secretary", "treasurer", "director",
    "general", "lois", "william", "anna", "grace",  # scholarship name prefixes
    "scholarship", "memorial", "foundation", "fellowship", "prize", "award",
    "the", "and", "or", "of", "in", "for", "to", "an", "a",
    "ranked", "1st", "2nd", "3rd", "4th", "5th", "6th", "first", "second", "third", "fourth", "fifth", "sixth",
    "high", "middle", "elementary", "track", "theme", "team", "category", "winners", "runner",
    "honorable", "honorary", "place", "places", "merit", "winner",
    "taft", "north", "south", "east", "west", "central", "lincoln",
    "sponsored", "supported", "endorsed", "judged",
}


@dataclasses.dataclass
class Awardee:
    program: str
    year: int
    name: str
    nameZh: str | None = None
    level: str | None = None
    affiliation: str | None = None
    field: str | None = None
    bio: str | None = None
    category: str | None = None
    placement: str | None = None
    source: str | None = None

    def to_dict(self) -> dict:
        d = dataclasses.asdict(self)
        return {k: v for k, v in d.items() if v not in (None, "")}


def looks_like_name_line(line: str, *, require_level: bool = True) -> bool:
    """Best-effort detection of an awardee name line.

    When ``require_level`` is True (default) the line must contain a level
    keyword (e.g. "Ph.D.", "Undergraduate", "12th Grade"). This greatly
    reduces false positives from bio paragraphs.
    """
    line = line.strip()
    if not line or len(line) > 200:
        return False
    if CAPS_LINE.match(line):
        return False
    lower = line.lower()
    if any(tok in lower for tok in (
        "recipients", "awardees", "committee", "scholarship", "prize",
        "page |", "p age", "anniversary journal", "sponsors", "essay contest",
    )):
        return False
    if not HAS_NAME_TOKEN.search(line):
        return False
    if require_level and not LEVEL_RE.search(line):
        return False
    # First word must look like a person's first name (not "Department" etc.)
    first_token = line.split()[0].strip(".,").lower()
    if first_token in NOT_A_NAME:
        return False
    return True


# Pattern matching a "bare" name line: 1-4 capitalized English tokens
# (optionally with a hyphen or apostrophe), optionally followed by Chinese
# characters. Used for the 2021-2024 layout where the name and the level live
# on separate lines.
BARE_NAME = re.compile(
    r"^[A-Z][A-Za-z\.\-']+"
    r"(?:[\s\-][A-Z][A-Za-z\.\-']+){0,3}"
    r"(?:\s*\([A-Za-z][^)]{0,40}\))?"
    r"\s*[\u4e00-\u9fff]{0,8}\s*$"
)


def looks_like_bare_name(line: str) -> bool:
    """Match a name-only line such as ``Yang Luo 罗阳``.

    Returns False for lines containing punctuation, sentences, or any token
    that's a level/role keyword.
    """
    line = line.strip()
    if not line or len(line) > 80:
        return False
    if CAPS_LINE.match(line):
        return False
    if not BARE_NAME.match(line):
        return False
    if LEVEL_RE.search(line):
        return False
    tokens = [t.lower().strip(".,") for t in re.split(r"\s+|\(|\)", line) if t]
    if any(t in NOT_A_NAME for t in tokens):
        return False
    return True


def line_starts_with_level(line: str) -> bool:
    """True if the line begins with a level keyword (often followed by a
    comma and affiliation). Used for the two-line 2021-2024 layout."""
    line = line.strip()
    if not line:
        return False
    m = LEVEL_RE.match(line)
    return bool(m)


PLACEMENT_RE = re.compile(
    r"\b(1st|2nd|3rd|4th|5th|6th|First|Second|Third|Fourth|Fifth|Sixth)\s*Place\b",
    re.I,
)


def parse_awardee_block(
    block_lines: list[str],
    program: str,
    year: int,
    source: str,
    category: str | None = None,
) -> list[Awardee]:
    """Parse a contiguous block of lines into one or more Awardee records.

    Two patterns are supported:
      1. "1st Place: NameA, NameB - Title" — used by STEAM/AI Challenge
         winner lists. Each comma-separated name becomes its own record.
      2. "Name 中文名, Level\nAffiliation\nBio..." — used by every program with
         narrative awardee write-ups. We only treat a line as a name line if
         it contains a level keyword (Ph.D./Undergraduate/etc.) which avoids
         capturing bio paragraphs.
    """
    out: list[Awardee] = []
    seen_names: set[str] = set()
    i = 0
    while i < len(block_lines):
        line = block_lines[i].strip()
        if not line:
            i += 1
            continue

        # Pattern 1: "1st Place: ..." placement banners.
        placement_match = PLACEMENT_RE.search(line)
        if placement_match and ":" in line:
            placement = placement_match.group(0)
            after = line.split(":", 1)[1].strip()
            # Drop trailing essay title separators like " — \"...\"" or " - "
            after = re.split(r"\s[-—–⎯]\s|—|⎯", after, maxsplit=1)[0]
            names = [n.strip() for n in SPLIT_NAMES.split(after) if n.strip()]
            for n in names:
                m = NAME_PROBE.match(n)
                if not m:
                    continue
                name = clean_name(m.group(1))
                if not name or name.lower() in NOT_A_NAME:
                    continue
                if 1 < len(name.split()) <= 4 and name.lower() not in seen_names:
                    seen_names.add(name.lower())
                    out.append(
                        Awardee(
                            program=program,
                            year=year,
                            name=name,
                            nameZh=m.group(3) or None,
                            placement=placement,
                            category=category,
                            source=source,
                        )
                    )
            i += 1
            continue

        # Pattern 2a: two-line header used in 2021-2024 CESASC journals:
        #     "Pan Lu 鲁盼"
        #     "Ph.D. Candidate, Computer Science, UCLA"
        # The name line has no level; the next line begins with a level.
        if (
            looks_like_bare_name(line)
            and i + 1 < len(block_lines)
            and line_starts_with_level(block_lines[i + 1])
        ):
            m = NAME_PROBE.match(line)
            if m:
                name = clean_name(m.group(1))
                if (
                    name
                    and name.lower() not in NOT_A_NAME
                    and len(name.split()) >= 2
                    and not LEVEL_RE.search(name)
                    and not any(t.lower() in NOT_A_NAME for t in name.split())
                    and name.lower() not in seen_names
                ):
                    seen_names.add(name.lower())
                    nameZh = m.group(3) or None
                    level_line = block_lines[i + 1].strip()
                    # split first comma → level, affiliation
                    if "," in level_line:
                        level, _, aff = level_line.partition(",")
                    else:
                        level, aff = level_line, ""
                    level = level.strip()[:80]
                    affiliation = aff.strip()[:200] or None

                    # collect bio
                    bio_parts: list[str] = []
                    j = i + 2
                    while j < len(block_lines):
                        bln = block_lines[j].strip()
                        if not bln:
                            j += 1
                            continue
                        if (
                            looks_like_bare_name(bln)
                            and j + 1 < len(block_lines)
                            and line_starts_with_level(block_lines[j + 1])
                        ):
                            break
                        if looks_like_name_line(bln):
                            break
                        if PLACEMENT_RE.search(bln):
                            break
                        if detect_section(bln):
                            break
                        if re.search(r"\bScholarship\b|\bMemorial\b|\bFellowship\b|\bFoundation\b", bln):
                            j += 1
                            continue
                        bio_parts.append(bln)
                        j += 1
                        if sum(len(p) for p in bio_parts) > 800:
                            break
                    bio = " ".join(bio_parts).strip() or None
                    out.append(
                        Awardee(
                            program=program,
                            year=year,
                            name=name,
                            nameZh=nameZh,
                            level=level or None,
                            affiliation=affiliation,
                            bio=bio,
                            category=category,
                            source=source,
                        )
                    )
                    i = j
                    continue

        # Pattern 2: full awardee headers "Name 中文名, Level".
        if looks_like_name_line(line):
            m = NAME_PROBE.match(line)
            if not m:
                i += 1
                continue
            name = clean_name(m.group(1))
            if not name or name.lower() in NOT_A_NAME or len(name.split()) < 2:
                i += 1
                continue
            # Reject if the captured "name" is itself a level keyword
            # (e.g. "High School", "Middle School", "Track I").
            if LEVEL_RE.search(name) or any(
                tok.lower() in NOT_A_NAME for tok in name.split()
            ):
                i += 1
                continue
            if name.lower() in seen_names:
                i += 1
                continue
            seen_names.add(name.lower())
            nameZh = m.group(3) or None

            # Level extracted from rest of the same line.
            rest = line[m.end():].strip(" ,，；;|·")
            level_match = LEVEL_RE.search(rest)
            level = (
                rest[level_match.start():].strip()[:80]
                if level_match
                else (rest[:80] if rest else None)
            )

            # Look ahead for affiliation + bio.
            affiliation = None
            bio_parts: list[str] = []
            j = i + 1
            # Affiliation usually one line, doesn't itself look like a name line
            if j < len(block_lines):
                nxt = block_lines[j].strip()
                if (
                    nxt
                    and not looks_like_name_line(nxt)
                    and not PLACEMENT_RE.search(nxt)
                    and len(nxt) < 220
                ):
                    affiliation = nxt[:200]
                    j += 1

            while j < len(block_lines):
                bln = block_lines[j].strip()
                if not bln:
                    j += 1
                    continue
                if looks_like_name_line(bln):
                    break
                # Stop on placement/section/category headers.
                if PLACEMENT_RE.search(bln):
                    break
                if detect_section(bln):
                    break
                # Skip stand-alone scholarship/category names that come after
                # an awardee record (e.g. "William (Bill) Chang Memorial Scholarship").
                if re.search(r"\bScholarship\b|\bPrize\b|\bMemorial\b|\bFellowship\b|\bFoundation\b", bln):
                    j += 1
                    continue
                bio_parts.append(bln)
                j += 1
                if sum(len(p) for p in bio_parts) > 800:
                    break

            bio = " ".join(bio_parts).strip() or None
            out.append(
                Awardee(
                    program=program,
                    year=year,
                    name=name,
                    nameZh=nameZh,
                    level=level,
                    affiliation=affiliation,
                    bio=bio,
                    category=category,
                    source=source,
                )
            )
            i = j
            continue

        i += 1

    return out


def clean_name(raw: str) -> str:
    """Normalise a raw name string."""
    raw = raw.strip(" ,，；;|·")
    raw = re.sub(r"^(Mr\.?|Ms\.?|Mrs\.?|Dr\.?|Prof\.?)\s+", "", raw)
    raw = re.sub(r"\s+", " ", raw)
    return raw.strip()


# ---------------------------------------------------------------------------
# Reviewer parsing (committee pages)
# ---------------------------------------------------------------------------

@dataclasses.dataclass
class Reviewer:
    program: str
    year: int
    name: str
    nameZh: str | None = None
    affiliation: str | None = None
    role: str | None = None
    source: str | None = None


def parse_committee_block(
    block_lines: list[str],
    program: str,
    year: int,
    source: str,
) -> list[Reviewer]:
    out: list[Reviewer] = []
    seen: set[str] = set()
    for line in block_lines:
        line = line.strip()
        if not looks_like_name_line(line):
            continue
        # Multi-column committee pages: split on multiple spaces or other separators
        # treat each cell as a candidate name+title combo
        cells = re.split(r"\s{2,}|(?:Ph\.D\.|M\.F\.A\.?|M\.S\.?|MBA)\s+(?=[A-Z])", line)
        for cell in cells:
            cell = cell.strip(" ,，；;|·")
            if not cell:
                continue
            m = NAME_PROBE.match(cell)
            if not m:
                continue
            name = m.group(1).strip()
            name = re.sub(r"^(Mr\.?|Ms\.?|Dr\.?|Prof\.?)\s+", "", name)
            if len(name.split()) < 2 or len(name.split()) > 4:
                continue
            nameZh = m.group(3) or None
            rest = cell[m.end():].strip(" ,，；;|·")
            key = name.lower()
            if key in seen:
                continue
            seen.add(key)
            out.append(
                Reviewer(
                    program=program,
                    year=year,
                    name=name,
                    nameZh=nameZh,
                    role=rest[:120] or None,
                    source=source,
                )
            )
    return out


# ---------------------------------------------------------------------------
# PDF processing
# ---------------------------------------------------------------------------


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFC", text)
    text = text.replace("\u2018", "'").replace("\u2019", "'")
    text = text.replace("\u201c", '"').replace("\u201d", '"')
    return text


def extract_pdf(pdf_path: Path) -> dict[str, list[str]]:
    """Return a mapping of "<program>:<kind>" -> list of text lines.

    Uses a streaming line-by-line scan:
      * When a section header line is seen, switch the "current" section.
      * When a stop marker (e.g. "CESASC Former Presidents") is seen, clear
        the current section.
      * Subsequent non-empty lines are appended to the current section.
      * If a page contains no section header, the carry-forward is bounded:
        after one full page without seeing either a header or any
        section-relevant text, we drop the current context.
    """
    sections: dict[tuple[str, str], list[str]] = defaultdict(list)
    current: tuple[str, str] | None = None
    pages_since_header = 0
    MAX_CARRY = 1
    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = normalize(page.extract_text() or "")
            if not text:
                continue
            saw_header_on_page = False
            for raw in text.split("\n"):
                line = raw.strip()
                if not line:
                    continue
                if is_stop_marker(line):
                    current = None
                    continue
                hit = detect_section(line)
                if hit:
                    current = hit
                    saw_header_on_page = True
                    continue
                if current is None:
                    continue
                sections[current].append(line)
            if saw_header_on_page:
                pages_since_header = 0
            else:
                pages_since_header += 1
                if pages_since_header > MAX_CARRY:
                    current = None
            # mark page break with empty line in section content (helps parser)
            if current is not None:
                sections[current].append("")
    out: dict[str, list[str]] = {}
    for (prog, kind), lines in sections.items():
        out[f"{prog}:{kind}"] = lines
    return out


def process(pdf_path: Path, out_dir: Path) -> tuple[list[Awardee], list[Reviewer]]:
    year = year_from_filename(pdf_path)
    if year is None:
        print(f"[skip] cannot derive year from {pdf_path.name}")
        return [], []
    print(f"[extract] {pdf_path.name} (year={year})")
    sections = extract_pdf(pdf_path)
    if not sections:
        print(f"  -> no sections detected; PDF may need OCR")
        return [], []

    year_dir = out_dir / str(year)
    year_dir.mkdir(parents=True, exist_ok=True)

    awardees: list[Awardee] = []
    reviewers: list[Reviewer] = []

    for key, lines in sections.items():
        program, kind = key.split(":")
        # Persist verbatim text dump for manual review
        dump_path = year_dir / f"{program}-{kind}.txt"
        dump_path.write_text("\n".join(lines), encoding="utf-8")

        if kind == "awardees":
            parsed = parse_awardee_block(
                lines,
                program=program,
                year=year,
                source=pdf_path.name,
            )
            awardees.extend(parsed)
            print(
                f"  - {program}/{kind}: {len(lines)} lines -> {len(parsed)} awardees",
            )
        elif kind == "committee":
            parsed_r = parse_committee_block(
                lines,
                program=program,
                year=year,
                source=pdf_path.name,
            )
            reviewers.extend(parsed_r)
            print(
                f"  - {program}/{kind}: {len(lines)} lines -> {len(parsed_r)} reviewers",
            )

    return awardees, reviewers


def aggregate(
    all_awardees: list[Awardee],
    all_reviewers: list[Reviewer],
) -> tuple[list[dict], list[dict]]:
    # Awardees: assign IDs, dedupe (program, year, name)
    seen: set[tuple[str, int, str]] = set()
    awardees_out: list[dict] = []
    for a in sorted(all_awardees, key=lambda x: (x.program, -x.year, x.name)):
        key = (a.program, a.year, a.name.lower())
        if key in seen:
            continue
        seen.add(key)
        d = a.to_dict()
        d["id"] = f"{a.program}-{a.year}-{slugify(a.name)}"
        awardees_out.append(d)

    # Reviewers: dedupe by (program, name lowercased) and merge years
    bucket: dict[tuple[str, str], dict] = {}
    for r in all_reviewers:
        key = (r.program, r.name.lower())
        if key not in bucket:
            bucket[key] = {
                "program": r.program,
                "name": r.name,
                "nameZh": r.nameZh,
                "affiliation": r.affiliation,
                "role": r.role,
                "years": [r.year],
            }
        else:
            entry = bucket[key]
            if r.year not in entry["years"]:
                entry["years"].append(r.year)
            if r.nameZh and not entry.get("nameZh"):
                entry["nameZh"] = r.nameZh
            if r.role and not entry.get("role"):
                entry["role"] = r.role
    reviewers_out: list[dict] = []
    for entry in bucket.values():
        entry["years"].sort(reverse=True)
        entry["id"] = f"{entry['program']}-{slugify(entry['name'])}"
        # drop None
        reviewers_out.append({k: v for k, v in entry.items() if v not in (None, "")})
    reviewers_out.sort(key=lambda x: (x["program"], x["name"]))
    return awardees_out, reviewers_out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--journals", default="data/journals")
    ap.add_argument("--out-dir", default="extracted")
    ap.add_argument("--awardees-out", default="web/data/awardees.json")
    ap.add_argument("--reviewers-out", default="web/data/reviewers.json")
    ap.add_argument("--pdf", help="process a single PDF instead of all")
    args = ap.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    pdfs: Iterable[Path]
    if args.pdf:
        pdfs = [Path(args.pdf)]
    else:
        pdfs = sorted(Path(args.journals).glob("*.pdf"))

    all_awardees: list[Awardee] = []
    all_reviewers: list[Reviewer] = []
    for pdf in pdfs:
        try:
            a, r = process(pdf, out_dir)
        except Exception as exc:
            print(f"[error] {pdf.name}: {exc}")
            continue
        all_awardees.extend(a)
        all_reviewers.extend(r)

    awardees_out, reviewers_out = aggregate(all_awardees, all_reviewers)

    Path(args.awardees_out).parent.mkdir(parents=True, exist_ok=True)
    with open(args.awardees_out, "w", encoding="utf-8") as f:
        json.dump(awardees_out, f, indent=2, ensure_ascii=False)
    with open(args.reviewers_out, "w", encoding="utf-8") as f:
        json.dump(reviewers_out, f, indent=2, ensure_ascii=False)

    print(
        f"\nWrote {len(awardees_out)} awardees -> {args.awardees_out}\n"
        f"Wrote {len(reviewers_out)} reviewers -> {args.reviewers_out}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
