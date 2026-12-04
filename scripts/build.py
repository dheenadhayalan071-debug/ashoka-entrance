#!/usr/bin/env python3
"""Embed the official paper page images into the portable app and root entry point."""
from pathlib import Path
import base64
import json
import re

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "Ashoka-Sprint.html"
INDEX = ROOT / "index.html"
ASSET_DIR = ROOT / "assets" / "extracted"

pages = {}
for paper in ("paper1", "paper2"):
    files = sorted(ASSET_DIR.glob(f"{paper}-page-*.webp"))
    if not files:
        raise SystemExit(f"No page images found for {paper}")
    pages[paper] = [
        "data:image/webp;base64," + base64.b64encode(path.read_bytes()).decode("ascii")
        for path in files
    ]

source = APP.read_text()
pattern = re.compile(
    r"// PAPER_PAGES_BEGIN\n.*?\n      // PAPER_PAGES_END",
    re.DOTALL,
)
snippet = (
    "// PAPER_PAGES_BEGIN\n"
    "      const PAPER_PAGES = "
    + json.dumps(pages, separators=(",", ":"))
    + ";\n"
    "      // PAPER_PAGES_END"
)
source, count = pattern.subn(lambda _: snippet, source)
if count != 1:
    raise SystemExit("Could not find the PAPER_PAGES marker block")
APP.write_text(source)
INDEX.write_text(source)
print(f"Embedded {len(pages['paper1'])} Paper 1 pages and {len(pages['paper2'])} Paper 2 pages")
