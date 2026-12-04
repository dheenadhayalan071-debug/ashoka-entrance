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
EXAM_DIR = ROOT / "assets" / "exam"

pages = {}
for paper in ("paper1", "paper2"):
    files = sorted(ASSET_DIR.glob(f"{paper}-page-*.webp"))
    if not files:
        raise SystemExit(f"No page images found for {paper}")
    pages[paper] = [
        "data:image/webp;base64," + base64.b64encode(path.read_bytes()).decode("ascii")
        for path in files
    ]

questions_path = EXAM_DIR / "questions.json"
figures_path = EXAM_DIR / "figures.json"
if not questions_path.exists() or not figures_path.exists():
    raise SystemExit("Run scripts/build_exam.py first to create the CBT data")
questions = json.loads(questions_path.read_text())
figure_files = json.loads(figures_path.read_text())
figures = {"paper1": {}, "paper2": {}}
for paper, items in figure_files.items():
    for number, files in items.items():
        figures[paper][number] = [
            "data:image/webp;base64,"
            + base64.b64encode((ROOT / name).read_bytes()).decode("ascii")
            for name in files
        ]

source = APP.read_text()
exam_pattern = re.compile(
    r"// EXAM_DATA_BEGIN\n.*?      // EXAM_DATA_END",
    re.DOTALL,
)
exam_snippet = (
    "// EXAM_DATA_BEGIN\n"
    "      const PAPER_QUESTIONS = "
    + json.dumps(questions, ensure_ascii=False, separators=(",", ":"))
    + ";\n      const PAPER_FIGURES = "
    + json.dumps(figures, separators=(",", ":"))
    + ";\n      // EXAM_DATA_END"
)
source, exam_count = exam_pattern.subn(lambda _: exam_snippet, source)
if exam_count != 1:
    raise SystemExit("Could not find the EXAM_DATA marker block")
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
print(
    f"Embedded {len(pages['paper1'])} Paper 1 pages, {len(pages['paper2'])} Paper 2 pages, "
    f"{sum(len(v) for v in questions.values())} CBT questions and "
    f"{sum(len(v) for p in figures.values() for v in p.values())} figure crops"
)
