"""Import user-supplied high-resolution portraits into the website assets.

Reads from ``data/imgs/<YEAR>_scholarship_photos/<Program>/<File>`` and writes
optimized JPEGs to ``web/public/portraits/<program-slug>/<year>/<name-slug>.jpg``,
overwriting any previously extracted lower-resolution image at the same path.

Filename → awardee resolution
-----------------------------
We accept fairly loose filenames. The matcher slugifies both sides and looks
for an awardee whose canonical name slug is contained in the file slug, or
vice versa. A small explicit override map handles edge cases (e.g. the
journal records "Junze Zhang" but the uploaded photo is "Jenny Zhang.jpg" —
"Jenny" being her preferred English name).

Image processing
----------------
* PNGs are flattened onto white before JPEG encoding (preserves the look of
  studio backgrounds without writing a 4 MB transparent PNG).
* Output is JPEG, quality 90, max long-edge 1200 px.
* ``portraitUrl`` in ``web/data/curated/<YEAR>/awardees.json`` is updated to
  point at the newly imported file. Re-run ``scripts/merge_data.py``
  afterwards to surface them on the site.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Iterable

from PIL import Image
from slugify import slugify


ROOT = Path(__file__).resolve().parents[1]
YEAR = 2026
SRC_ROOT = ROOT / f"data/imgs/{YEAR}_scholarship_photos"
DEST_ROOT = ROOT / "web/public/portraits"
CURATED = ROOT / f"web/data/curated/{YEAR}/awardees.json"

LONG_EDGE = 1200
JPEG_QUALITY = 90

# Map source folder names (as they appear on disk) → site program key.
PROGRAM_DIR_MAP: dict[str, str] = {
    "cesasc": "cesasc",
    "Lisa Lu": "lisa-lu",
    "JHJ": "jhj",
    "gog": "gog",
    "steam": "steam",
    "ai-challenge": "ai-challenge",
}

# Filename slug → awardee canonical name. Used when the slugified filename
# can't be auto-matched to an awardee record.
EXPLICIT_NAME_OVERRIDES: dict[tuple[str, str], str] = {
    ("gog", "jenny-zhang"): "Junze Zhang",
}


def load_curated() -> list[dict]:
    return json.loads(CURATED.read_text())


def file_slug(path: Path) -> str:
    """Slug derived from the filename. Handles "Zida_Wu - zida wu.jpg"
    style filenames by collapsing whitespace + punctuation."""
    return slugify(path.stem.replace("_", " "))


def match_awardee(
    file_slug_str: str,
    program: str,
    awardees: list[dict],
) -> dict | None:
    override = EXPLICIT_NAME_OVERRIDES.get((program, file_slug_str))
    if override:
        for a in awardees:
            if a.get("program") == program and a.get("name") == override:
                return a
    candidates = [a for a in awardees if a.get("program") == program and a.get("year") == YEAR]
    file_tokens = set(file_slug_str.split("-"))
    best: tuple[int, dict] | None = None
    for a in candidates:
        name_slug = slugify(a["name"])
        if name_slug == file_slug_str:
            return a
        # Allow filename to contain or be contained by name slug
        if file_slug_str in name_slug or name_slug in file_slug_str:
            score = len(set(name_slug.split("-")) & file_tokens)
            if best is None or score > best[0]:
                best = (score, a)
        else:
            # Token overlap fallback (e.g. "alice-feng" vs "alice-feng-extra")
            shared = set(name_slug.split("-")) & file_tokens
            if len(shared) >= 2:  # both first and last name tokens overlap
                if best is None or len(shared) > best[0]:
                    best = (len(shared), a)
    return best[1] if best else None


def import_one(src: Path, dest: Path) -> None:
    img = Image.open(src)
    if img.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", img.size, "white")
        bg.paste(img, mask=img.split()[-1] if img.mode in ("RGBA", "LA") else None)
        img = bg
    elif img.mode != "RGB":
        img = img.convert("RGB")
    img.thumbnail((LONG_EDGE, LONG_EDGE), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)


def iter_source_files() -> Iterable[tuple[str, Path]]:
    for prog_dir_name, program in PROGRAM_DIR_MAP.items():
        prog_dir = SRC_ROOT / prog_dir_name
        if not prog_dir.exists():
            continue
        for p in sorted(prog_dir.iterdir()):
            if p.is_dir():
                continue
            if p.name.startswith("."):
                continue
            if p.suffix.lower() not in {".jpg", ".jpeg", ".png", ".heic", ".webp"}:
                continue
            yield program, p


def main() -> int:
    if not SRC_ROOT.exists():
        print(f"missing source directory: {SRC_ROOT}", file=sys.stderr)
        return 1
    awardees = load_curated()
    matched = 0
    unmatched: list[str] = []
    for program, src in iter_source_files():
        fslug = file_slug(src)
        awardee = match_awardee(fslug, program, awardees)
        if not awardee:
            unmatched.append(f"{program}/{src.name}  (slug={fslug})")
            continue
        slug = slugify(awardee["name"])
        dest = DEST_ROOT / program / str(YEAR) / f"{slug}.jpg"
        import_one(src, dest)
        rel = f"/portraits/{program}/{YEAR}/{slug}.jpg"
        awardee["portraitUrl"] = rel
        matched += 1
        print(f"  [ok] {src.name:35} -> {rel}")

    CURATED.write_text(json.dumps(awardees, indent=2, ensure_ascii=False))

    if unmatched:
        print("\n--- UNMATCHED FILES ---")
        for u in unmatched:
            print(f"  {u}")
    print(
        f"\nImported {matched} portraits."
        f"  ({len(unmatched)} unmatched.)"
        "\nRe-run scripts/merge_data.py to refresh web/data/awardees.json."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
