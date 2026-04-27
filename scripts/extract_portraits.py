"""Extract awardee portraits from the 2026 CESASC journal.

Strategy:

1. For each awardee in `web/data/curated/<YEAR>/awardees.json`, look up
   the page that contains their name. We support a small set of aliases for
   journal-style spellings (e.g. ``Xinran (Wendy) Tong``).
2. On that page, locate the bounding box of the name (the longest matching
   text span) and gather every embedded image on the page.
3. The journal's awardee layouts pair each portrait either to the LEFT of the
   name (CESASC, Lisa Lu, GOG, JHJ, STEAM) or directly ABOVE the name (AI
   Challenge group photos). We pick the image whose CENTER is closest to the
   awardee's name center, after excluding the journal header logo.
4. The chosen image is rendered to a JPEG (long edge 600 px) and written to
   ``web/public/portraits/<program>/<year>/<slug>.jpg``. We also add a
   ``portraitUrl`` field to the awardee record.

The script is idempotent — re-running it overwrites any previously generated
portraits and refreshes the JSON.
"""
from __future__ import annotations

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

import fitz  # PyMuPDF
from PIL import Image
from io import BytesIO
from slugify import slugify


ROOT = Path(__file__).resolve().parents[1]
YEAR = 2026
PDF = ROOT / "data/journals/CESASC_2026_Journal_v4.pdf"
CURATED = ROOT / f"web/data/curated/{YEAR}/awardees.json"
PORTRAIT_DIR = ROOT / "web/public/portraits"
LONG_EDGE = 600  # output portrait long edge in pixels

# Some 2026 journal records use a nickname-in-parens form. Map our canonical
# `Awardee.name` to one or more search strings actually rendered in the PDF.
# Each alias is tried in order; the first one that produces a bbox wins.
NAME_ALIASES: dict[str, list[str]] = {
    "Xinran Tong": ["Xinran (Wendy) Tong", "Xinran Tong"],
    "Junze Zhang": ["Junze (Jenny) Zhang", "Junze Zhang"],
    "Yiran Gao": ["Yiran “Ryan” Gao", "Yiran"],
    "Charlotte Minji Cho": ["Charlotte Minji Cho", "Minji Cho"],
}

# The journal page header has the CESASC logo (xref 11). Always skip it.
HEADER_Y_LIMIT = 90.0


@dataclass
class TextSpan:
    text: str
    bbox: tuple[float, float, float, float]


def page_spans(page: fitz.Page) -> list[TextSpan]:
    spans: list[TextSpan] = []
    for block in page.get_text("dict").get("blocks", []):
        if block.get("type") != 0:
            continue
        for line in block.get("lines", []):
            for span in line.get("spans", []):
                t = span["text"].strip()
                if t:
                    spans.append(TextSpan(t, tuple(span["bbox"])))
    return spans


def find_name_bboxes(page: fitz.Page, name: str) -> list[tuple[float, float, float, float]]:
    """Return every bounding box of the awardee name on the page.

    Some layouts (AI Challenge group photos) repeat the name twice: once in
    the section headline and again in the photo caption. We need both
    occurrences so the matching pass can pick the one that's closest to a
    portrait.
    """
    quads = page.search_for(name, quads=True) or []
    out: list[tuple[float, float, float, float]] = []
    for q in quads:
        rect = q.rect if hasattr(q, "rect") else q
        out.append((rect.x0, rect.y0, rect.x1, rect.y1))
    return out


def list_image_rects(page: fitz.Page) -> list[tuple[int, tuple[float, float, float, float]]]:
    out: list[tuple[int, tuple[float, float, float, float]]] = []
    for img in page.get_images(full=True):
        xref = img[0]
        rects = page.get_image_rects(xref)
        for r in rects:
            if r.y1 < HEADER_Y_LIMIT:
                continue  # skip page header logo
            # require minimal portrait size to filter out stray icons
            if (r.x1 - r.x0) < 30 or (r.y1 - r.y0) < 30:
                continue
            out.append((xref, (r.x0, r.y0, r.x1, r.y1)))
    return out


def center(box: tuple[float, float, float, float]) -> tuple[float, float]:
    return ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2)


def dist(a: tuple[float, float], b: tuple[float, float]) -> float:
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5


def candidate_pairs(
    name_bboxes: list[tuple[float, float, float, float]],
    images: list[tuple[int, tuple[float, float, float, float]]],
) -> list[tuple[float, int, tuple[float, float, float, float]]]:
    """Return all (distance, xref, image_bbox) candidates for one name.

    A pair is a candidate when the image sits ABOVE the name (caption layout
    used for AI Challenge group photos — image directly above text and
    horizontally overlapping) OR to the LEFT of the name (image-then-text
    paragraph layout used for everything else). The caller sorts by distance
    so it can greedy-pick globally and avoid duplicate-assignment artifacts.
    """
    out: list[tuple[float, int, tuple[float, float, float, float]]] = []
    for name_bbox in name_bboxes:
        name_cx, name_cy = center(name_bbox)
        for xref, ibox in images:
            ix0, iy0, ix1, iy1 = ibox
            ic = center(ibox)
            # caption layout: image directly above name (within 60pt vertical
            # gap) AND horizontally overlapping the name span.
            is_above_caption = (
                iy1 <= name_bbox[1] + 4
                and (name_bbox[1] - iy1) < 60
                and ix0 < name_bbox[2] + 30
                and ix1 > name_bbox[0] - 30
            )
            # paragraph layout: image directly to the LEFT (within 100pt
            # horizontal gap to handle the wider STEAM essay layout) and
            # vertically aligned with the name's y-band.
            is_left_paragraph = (
                ix1 <= name_bbox[0] + 4
                and (name_bbox[0] - ix1) < 100
                and abs(ic[1] - name_cy) < 80
            )
            if not (is_above_caption or is_left_paragraph):
                continue
            d = dist(ic, (name_cx, name_cy))
            out.append((d, xref, ibox))
    return out


def save_portrait(
    page: fitz.Page,
    box: tuple[float, float, float, float],
    out_path: Path,
) -> None:
    """Render the portion of the page contained by `box` to a JPEG."""
    matrix = fitz.Matrix(3, 3)  # 3x supersample for crispness
    clip = fitz.Rect(*box)
    pix = page.get_pixmap(matrix=matrix, clip=clip, alpha=False)
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    img.thumbnail((LONG_EDGE, LONG_EDGE), Image.LANCZOS)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "JPEG", quality=88, optimize=True)


def main() -> int:
    if not PDF.exists():
        print(f"missing pdf: {PDF}", file=sys.stderr)
        return 1
    PORTRAIT_DIR.mkdir(parents=True, exist_ok=True)

    awardees = json.loads(CURATED.read_text())
    aw_year = [a for a in awardees if a.get("year") == YEAR]

    doc = fitz.open(PDF)

    def search_names_for(canonical: str) -> list[str]:
        return NAME_ALIASES.get(canonical, [canonical])

    # Pre-compute "<page> contains <name>" pairs for fast lookup.
    name_to_page: dict[str, int] = {}
    for a in aw_year:
        canonical = a["name"]
        for sn in search_names_for(canonical):
            found = False
            for pno, page in enumerate(doc, 1):
                text = page.get_text() or ""
                if sn in text:
                    name_to_page[canonical] = pno
                    found = True
                    break
            if found:
                break

    # Build per-page candidate pairs across ALL awardees on that page, then
    # greedily assign by ascending distance. This ensures, e.g., the AI
    # Challenge caption row pairs each name with the image directly above it
    # rather than letting later awardees claim earlier awardees' photos.
    page_to_awardees: dict[int, list[dict]] = {}
    for a in aw_year:
        pno = name_to_page.get(a["name"])
        if pno is not None:
            page_to_awardees.setdefault(pno, []).append(a)

    assignments: dict[int, tuple[int, tuple[float, float, float, float]]] = {}
    skipped: list[str] = []

    for pno, awardees_on_page in page_to_awardees.items():
        page = doc[pno - 1]
        images = list_image_rects(page)
        # Collect all candidate pairs across all awardees on this page.
        all_candidates: list[tuple[float, int, dict, tuple[float, float, float, float]]] = []
        bbox_index: dict[str, list[tuple[float, float, float, float]]] = {}
        for a in awardees_on_page:
            bboxes: list[tuple[float, float, float, float]] = []
            for sn in search_names_for(a["name"]):
                bboxes = find_name_bboxes(page, sn)
                if bboxes:
                    break
            if not bboxes:
                skipped.append(f"{a['name']}: no bbox on p{pno}")
                continue
            bbox_index[a["name"]] = bboxes
            for d, xref, ibox in candidate_pairs(bboxes, images):
                all_candidates.append((d, xref, a, ibox))

        # Greedy global match: shortest distance wins.
        all_candidates.sort(key=lambda x: x[0])
        used_names: set[str] = set()
        used_xrefs: set[int] = set()
        for d, xref, a, ibox in all_candidates:
            if a["name"] in used_names or xref in used_xrefs:
                continue
            used_names.add(a["name"])
            used_xrefs.add(xref)
            assignments[id(a)] = (xref, ibox)

        # Fallback for combined photos: if one image is shared by multiple
        # awardees (e.g. a single team photo of two people), let unmatched
        # awardees on the same page reuse a nearby image as long as their
        # name bbox is close to it.
        for a in awardees_on_page:
            if id(a) in assignments or a["name"] not in bbox_index:
                continue
            best: tuple[float, int, tuple[float, float, float, float]] | None = None
            for nb in bbox_index[a["name"]]:
                ncx, ncy = center(nb)
                for xref, ibox in images:
                    ic = center(ibox)
                    d = dist(ic, (ncx, ncy))
                    if d < 200 and (best is None or d < best[0]):
                        best = (d, xref, ibox)
            if best:
                assignments[id(a)] = (best[1], best[2])

        for a in awardees_on_page:
            if id(a) not in assignments:
                skipped.append(f"{a['name']}: no portrait match on p{pno}")

    matched = 0
    for a in aw_year:
        pno = name_to_page.get(a["name"])
        if pno is None:
            print(f"  [skip] {a['name']}: name not found in PDF")
            continue
        if id(a) not in assignments:
            continue
        xref, ibox = assignments[id(a)]
        page = doc[pno - 1]
        slug = slugify(a["name"])
        year = str(a["year"])
        out_path = PORTRAIT_DIR / a["program"] / year / f"{slug}.jpg"
        save_portrait(page, ibox, out_path)
        rel = f"/portraits/{a['program']}/{year}/{slug}.jpg"
        a["portraitUrl"] = rel
        matched += 1
        print(f"  [ok] {a['name']:30}  p{pno}  ->  {rel}")
    for s in skipped:
        print(f"  [skip] {s}")

    # Persist updated curated JSON (preserves all fields, just adds portraitUrl).
    CURATED.write_text(json.dumps(awardees, indent=2, ensure_ascii=False))

    print(f"\nMatched {matched}/{len(aw_year)} awardees with portraits.")
    print("Re-run scripts/merge_data.py to refresh web/data/awardees.json.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
