"""Probe a PDF using PyMuPDF (fitz). Useful for journals that have CID encoding
issues which trip up pdfplumber's text extraction.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import fitz  # PyMuPDF


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("--pages", type=str, default="", help="comma-separated 1-indexed page list")
    ap.add_argument("--full", action="store_true")
    args = ap.parse_args()

    pdf_path = Path(args.pdf)
    page_filter: set[int] | None = None
    if args.pages:
        page_filter = {int(x) for x in args.pages.split(",") if x.strip()}

    doc = fitz.open(pdf_path)
    print(f"=== {pdf_path.name} :: {doc.page_count} pages ===")
    for i, page in enumerate(doc, start=1):
        if page_filter and i not in page_filter:
            continue
        text = page.get_text("text") or ""
        head = text.replace("\n", " | ")[:400]
        print(f"--- p{i} ---")
        if args.full or page_filter:
            print(text)
        else:
            print(head)
    return 0


if __name__ == "__main__":
    sys.exit(main())
