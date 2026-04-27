"""Quickly inspect the structure of a CESASC journal PDF.

Prints:
- page count
- first ~500 chars of every page
- pages whose text contains scholarship/awardee/committee keywords (TOC clue)
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import pdfplumber


KEYWORDS = [
    "scholarship",
    "awardee",
    "recipient",
    "committee",
    "reviewer",
    "lisa lu",
    "jhj",
    "steam",
    "essay",
    "gog",
    "ai challenge",
    "winners",
    "selection",
]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("--full", action="store_true", help="dump full text per page")
    ap.add_argument("--pages", type=str, default="", help="comma-separated 1-indexed page list")
    args = ap.parse_args()

    pdf_path = Path(args.pdf)
    pages_filter: set[int] | None = None
    if args.pages:
        pages_filter = {int(x) for x in args.pages.split(",") if x.strip()}

    with pdfplumber.open(pdf_path) as pdf:
        n = len(pdf.pages)
        print(f"=== {pdf_path.name} :: {n} pages ===")
        for i, page in enumerate(pdf.pages, start=1):
            if pages_filter and i not in pages_filter:
                continue
            text = page.extract_text() or ""
            head = text.replace("\n", " | ")[:400]
            tags = [k for k in KEYWORDS if k in text.lower()]
            tag_str = f" [{', '.join(tags)}]" if tags else ""
            print(f"--- p{i}{tag_str} ---")
            if args.full or pages_filter:
                print(text)
            else:
                print(head)
    return 0


if __name__ == "__main__":
    sys.exit(main())
