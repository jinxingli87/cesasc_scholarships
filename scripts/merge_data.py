"""Merge per-year curated JSON files with the auto-extracted dataset.

Curated layout (the source of truth, edited by humans):

    web/data/curated/
    └── <year>/
        ├── awardees.json    # all programs, that year
        └── reviewers.json   # all programs, that year

Each new cycle, drop a new ``<year>/`` folder in here. The merge script
discovers them automatically by globbing the directory.

Strategy:
  * Read every ``curated/<year>/{awardees,reviewers}.json`` file. For each
    file, validate that every record's ``year`` (or ``years`` for reviewers)
    matches the folder it lives in — that catches the easy "saved in the
    wrong year folder" mistake.
  * Coverage is YEAR-level, not ``(program, year)``-level: once a
    ``curated/<year>/`` folder exists, every record on the site for that
    year comes exclusively from the curated set, even if auto-extraction
    has more records for the same year. This matches the natural
    workflow — a year folder is "open for human curation", and
    auto-extracted records for the same year are treated as already
    promoted into curated (or intentionally dropped). Empty curated
    files therefore yield empty years on the site, by design.
  * Tuples whose YEAR has no curated folder fall back to the
    auto-extracted records in ``extracted/awardees.auto.json``, after a
    cleanup pass that:
      - strips page-number digits glued to the end of a name
        (e.g. "Yejia Sun789")
      - drops obviously bogus entries (single-word names, "Facebook
        Hackathon", names that are level keywords, etc.)
      - flags every auto-extracted record with ``needsReview: true`` so
        the UI can render a yellow badge
  * Awardee records are deduplicated on ``(program, year,
    lowercased name)`` so accidental repeats in the source data don't
    surface twice on the site. The first occurrence wins.
  * Reviewers are merged similarly but additionally deduplicated by
    ``(program, lowercased name)``: ``years`` arrays are unioned and
    fields like ``affiliation``/``role`` are filled in from whichever
    record provides them.

Outputs:

    web/data/awardees.json
    web/data/reviewers.json

These files are bundled into the Next.js build by ``web/lib/data.ts``.
Never edit them directly — they will be overwritten the next time this
script runs.

Usage:
    python3 scripts/merge_data.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CURATED_DIR = ROOT / "web/data/curated"
AUTO_AW = ROOT / "extracted/awardees.auto.json"
AUTO_RV = ROOT / "extracted/reviewers.auto.json"
OUT_AW = ROOT / "web/data/awardees.json"
OUT_RV = ROOT / "web/data/reviewers.json"

TRAILING_DIGITS = re.compile(r"\d+$")
LEVEL_TOKENS = {
    "ph.d.", "phd", "m.s.", "ms", "m.a.", "ma", "b.a.", "ba", "b.s.", "bs",
    "m.f.a.", "mfa", "candidate", "undergraduate", "graduate", "student",
    "senior", "junior", "sophomore", "freshman", "researcher",
    "completed",
}
BAD_NAME_TOKENS = {
    "facebook", "hackathon", "scholarship", "memorial", "foundation",
    "completed", "department", "institute",
}


def clean_name(name: str) -> str | None:
    name = name.strip()
    if not name:
        return None
    eng = re.match(r"^[A-Za-z][A-Za-z\.\-' ]+", name)
    if eng:
        name = eng.group(0).strip()
    parts = name.split()
    cleaned: list[str] = []
    for p in parts:
        p = TRAILING_DIGITS.sub("", p)
        if not p:
            continue
        cleaned.append(p)
    if not cleaned:
        return None
    out = " ".join(cleaned)
    if len(cleaned) < 2 or len(cleaned) > 5:
        return None
    if any(t.lower() in BAD_NAME_TOKENS for t in cleaned):
        return None
    if any(t.lower() in LEVEL_TOKENS for t in cleaned):
        return None
    if not re.match(r"^[A-Z]", out):
        return None
    return out


def load_json(path: Path) -> list[dict]:
    if not path.exists():
        return []
    with path.open() as f:
        return json.load(f)


def discover_curated_years() -> list[int]:
    if not CURATED_DIR.exists():
        return []
    years: list[int] = []
    for child in sorted(CURATED_DIR.iterdir()):
        if not child.is_dir():
            continue
        if not child.name.isdigit():
            continue
        years.append(int(child.name))
    return years


def load_curated_awardees() -> list[dict]:
    out: list[dict] = []
    for year in discover_curated_years():
        path = CURATED_DIR / str(year) / "awardees.json"
        if not path.exists():
            continue
        records = load_json(path)
        for r in records:
            if r.get("year") != year:
                print(
                    f"[merge_data] {path}: record {r.get('name')!r}"
                    f" has year={r.get('year')}, expected {year}",
                    file=sys.stderr,
                )
        out.extend(records)
    return out


def load_curated_reviewers() -> list[dict]:
    out: list[dict] = []
    for year in discover_curated_years():
        path = CURATED_DIR / str(year) / "reviewers.json"
        if not path.exists():
            continue
        records = load_json(path)
        for r in records:
            yrs = r.get("years") or []
            if year not in yrs:
                print(
                    f"[merge_data] {path}: reviewer {r.get('name')!r}"
                    f" missing year={year} in years={yrs}",
                    file=sys.stderr,
                )
        out.extend(records)
    return out


def merge_awardees() -> list[dict]:
    curated = load_curated_awardees()
    auto = load_json(AUTO_AW)

    curated_years = set(discover_curated_years())
    seen: set[tuple[str, int, str]] = set()
    out: list[dict] = []

    def push(rec: dict) -> None:
        key = (rec["program"], rec["year"], rec["name"].strip().lower())
        if key in seen:
            return
        seen.add(key)
        out.append(rec)

    for a in curated:
        push(a)

    for a in auto:
        if a["year"] in curated_years:
            continue
        cleaned = clean_name(a["name"])
        if not cleaned:
            continue
        rec = dict(a)
        rec["name"] = cleaned
        rec.setdefault("needsReview", True)
        push(rec)

    out.sort(key=lambda x: (x["program"], -x["year"], x["name"]))
    return out


def merge_reviewers() -> list[dict]:
    curated = load_curated_reviewers()
    auto = load_json(AUTO_RV)
    curated_years = set(discover_curated_years())

    by_key: dict[tuple[str, str], dict] = {}

    def absorb(rec: dict) -> None:
        key = (rec["program"], rec["name"].strip().lower())
        existing = by_key.get(key)
        if existing:
            years = set(existing.get("years", [])) | set(rec.get("years", []))
            existing["years"] = sorted(years, reverse=True)
            for k in ("affiliation", "role", "nameZh", "alias", "degree"):
                if not existing.get(k) and rec.get(k):
                    existing[k] = rec[k]
        else:
            by_key[key] = dict(rec)

    # Curated records (across all per-year folders).
    for r in curated:
        absorb(r)

    # Auto records: only contribute YEARS not already covered by curated.
    # If filtering removes every year on the record, drop it.
    for r in auto:
        cleaned = clean_name(r["name"])
        if not cleaned:
            continue
        keep_years = [y for y in r.get("years", []) if y not in curated_years]
        if not keep_years:
            continue
        rec = dict(r)
        rec["name"] = cleaned
        rec["years"] = keep_years
        rec.setdefault("needsReview", True)
        absorb(rec)

    return sorted(by_key.values(), key=lambda x: (x["program"], x["name"]))


def main() -> int:
    aw = merge_awardees()
    rv = merge_reviewers()
    OUT_AW.write_text(json.dumps(aw, indent=2, ensure_ascii=False))
    OUT_RV.write_text(json.dumps(rv, indent=2, ensure_ascii=False))

    cur_years = discover_curated_years()
    cur_aw = load_curated_awardees()
    cur_yrs = sorted({(a["program"], a["year"]) for a in cur_aw})
    auto_yrs = sorted({(a["program"], a["year"]) for a in load_json(AUTO_AW)})
    print(
        f"Wrote {len(aw)} awardees, {len(rv)} reviewers.\n"
        f"  curated year folders ({len(cur_years)}): {cur_years}\n"
        f"  curated tuples       ({len(cur_yrs)}): {cur_yrs}\n"
        f"  auto tuples          ({len(auto_yrs)}): {auto_yrs}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
