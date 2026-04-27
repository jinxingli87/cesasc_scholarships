"""One-off seeder: scaffold ``web/data/curated/<year>/{awardees,reviewers}.json``
from ``extracted/{awardees,reviewers}.auto.json``.

The site already has hand-curated 2026 data; this script does NOT touch
``(program, year)`` tuples that the curated set already covers. For every
other tuple, it copies the auto-extracted record, runs it through the same
``clean_name`` cleanup that ``merge_data.py`` uses, stamps it with
``needsReview: true`` so the yellow review badge persists, and writes it
into the matching per-year folder.

Reviewers whose ``years`` array spans multiple years get split into one
record per year so each ends up in the correct folder; ``merge_data.py``
will re-union the years arrays at build time.

The script is idempotent: re-running it overwrites existing
``curated/<year>/awardees.json`` files for years that came from auto data,
but never touches a year whose every record was already curated.

Usage:
    python3 scripts/seed_curated_from_auto.py
"""
from __future__ import annotations

import json
from collections import defaultdict
from pathlib import Path

# Reuse the cleanup/validation logic so the seeded files round-trip
# cleanly through ``merge_data.py``.
from merge_data import clean_name, load_json, CURATED_DIR

ROOT = Path(__file__).resolve().parents[1]
AUTO_AW = ROOT / "extracted/awardees.auto.json"
AUTO_RV = ROOT / "extracted/reviewers.auto.json"


def discover_curated_tuples() -> set[tuple[str, int]]:
    """Return every (program, year) tuple already covered by curated files
    so we don't overwrite hand-verified records."""
    out: set[tuple[str, int]] = set()
    if not CURATED_DIR.exists():
        return out
    for year_dir in CURATED_DIR.iterdir():
        if not year_dir.is_dir() or not year_dir.name.isdigit():
            continue
        path = year_dir / "awardees.json"
        if not path.exists():
            continue
        for r in load_json(path):
            out.add((r["program"], r["year"]))
    return out


def seed_awardees(skip: set[tuple[str, int]]) -> dict[int, list[dict]]:
    by_year: dict[int, list[dict]] = defaultdict(list)
    for a in load_json(AUTO_AW):
        key = (a["program"], a["year"])
        if key in skip:
            continue
        cleaned = clean_name(a["name"])
        if not cleaned:
            continue
        rec = dict(a)
        rec["name"] = cleaned
        rec.setdefault("needsReview", True)
        by_year[a["year"]].append(rec)
    for year in by_year:
        by_year[year].sort(key=lambda r: (r["program"], r["name"]))
    return by_year


def seed_reviewers(skip_years: set[int]) -> dict[int, list[dict]]:
    """Split each auto reviewer into one record per year served, so the
    reviewer ends up in the matching ``curated/<year>/reviewers.json``."""
    by_year: dict[int, list[dict]] = defaultdict(list)
    for r in load_json(AUTO_RV):
        cleaned = clean_name(r["name"])
        if not cleaned:
            continue
        years = sorted(set(r.get("years", [])))
        for year in years:
            if year in skip_years:
                continue
            rec = dict(r)
            rec["name"] = cleaned
            rec["years"] = [year]
            rec.setdefault("needsReview", True)
            by_year[year].append(rec)
    for year in by_year:
        by_year[year].sort(key=lambda r: (r["program"], r["name"]))
    return by_year


def main() -> int:
    skip_tuples = discover_curated_tuples()
    # Years that are already 100% curated for ALL programs we know about
    # — for now that's just 2026.
    skip_full_years = {2026}

    aw_by_year = seed_awardees(skip_tuples)
    rv_by_year = seed_reviewers(skip_full_years)

    written: list[tuple[int, str, int]] = []
    for year, records in sorted(aw_by_year.items()):
        path = CURATED_DIR / str(year) / "awardees.json"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(records, indent=2, ensure_ascii=False))
        written.append((year, "awardees", len(records)))

    for year, records in sorted(rv_by_year.items()):
        path = CURATED_DIR / str(year) / "reviewers.json"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(records, indent=2, ensure_ascii=False))
        written.append((year, "reviewers", len(records)))

    print(f"Seeded {len(written)} files. Skipped tuples: {sorted(skip_tuples)}\n")
    for year, kind, n in written:
        print(f"  curated/{year}/{kind}.json  ({n} records)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
