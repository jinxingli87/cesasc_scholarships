"""Audit which journal PDFs have extractable text vs need OCR.

Heuristic: count alphabetic ASCII characters in first 5 pages with both pdfplumber
and PyMuPDF. PDFs with very low counts likely have font encoding issues.
"""
from __future__ import annotations

import sys
from pathlib import Path

import fitz
import pdfplumber


def alpha_ratio(text: str) -> float:
    if not text:
        return 0.0
    n_alpha = sum(1 for c in text if c.isalpha() and ord(c) < 128)
    return n_alpha / max(len(text), 1)


def audit(pdf: Path) -> tuple[int, int, float, float]:
    plumber_text = ""
    fitz_text = ""
    n_pages = 0
    try:
        with pdfplumber.open(pdf) as p:
            n_pages = len(p.pages)
            for page in p.pages[:6]:
                plumber_text += (page.extract_text() or "") + "\n"
    except Exception as e:
        print(f"  pdfplumber err: {e}")
    try:
        d = fitz.open(pdf)
        for page in list(d)[:6]:
            fitz_text += page.get_text("text") + "\n"
    except Exception as e:
        print(f"  fitz err: {e}")
    return n_pages, len(plumber_text), alpha_ratio(plumber_text), alpha_ratio(fitz_text)


def main() -> int:
    journals_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("data/journals")
    rows: list[tuple[str, int, int, float, float, str]] = []
    for pdf in sorted(journals_dir.glob("*.pdf")):
        n, length, plumber_alpha, fitz_alpha = audit(pdf)
        verdict = "OK" if max(plumber_alpha, fitz_alpha) > 0.3 else "OCR"
        rows.append((pdf.name, n, length, plumber_alpha, fitz_alpha, verdict))
    print(f"{'file':<55} {'pgs':>4} {'plen':>6} {'plumb%':>7} {'fitz%':>7}  verdict")
    for r in rows:
        print(f"{r[0]:<55} {r[1]:>4} {r[2]:>6} {r[3]*100:>6.1f}% {r[4]*100:>6.1f}%  {r[5]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
