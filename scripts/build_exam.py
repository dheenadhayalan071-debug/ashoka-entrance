#!/usr/bin/env python3
"""Build structured CBT question data and cropped official figures.

The source is the text/position JSON captured from Ashoka's official sample
paper PDFs. The generated files are embedded into the single-file app by
scripts/build.py. No network access or runtime dependency is required.
"""
from pathlib import Path
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets" / "extracted"
OUT = ROOT / "assets" / "exam"
OUT.mkdir(exist_ok=True)

QPAGE = {
    "paper1": [1,1,2,2,3,3,4,4,5,5,5,5,6,6,6,7,7,7,8,8,9,9,9,10,10,10,11,11,11,12,12,12,13,13,13,14,15,15,16,16],
    "paper2": [1,1,1,2,2,3,4,4,5,5,6,6,6,7,7,7,8,8,8,9,10,10,11,11,11,11,12,12,12,13,13,13,14,14,15,15,16,16,16,17],
}

# Figure/table regions in PDF coordinates (page, left, top, right, bottom).
# They were measured from the text-position map, then checked against the
# question flow so each crop contains only the visual, not the question text.
CROPS = {
    "paper1": {
        1: [(1, 35, 275, 577, 550)],
        4: [(2, 35, 590, 577, 720)],
        7: [(4, 35, 150, 577, 380)],
        8: [(4, 35, 510, 577, 633)],
        17: [(7, 35, 360, 577, 473)],
        19: [(8, 35, 185, 577, 393)],
        23: [(9, 35, 566, 577, 720)],
        24: [(10, 35, 185, 577, 298)],
        28: [(11, 35, 315, 577, 400)],
        34: [(13, 35, 500, 577, 590)],
        36: [(14, 35, 268, 577, 405), (14, 35, 425, 577, 546), (15, 35, 70, 577, 330)],
        40: [(16, 35, 423, 577, 532)],
    },
    "paper2": {
        5: [(2, 35, 405, 577, 720), (3, 35, 105, 577, 310)],
        7: [(4, 35, 90, 577, 278)],
        9: [(5, 35, 90, 577, 300)],
        20: [(9, 35, 187, 577, 367), (9, 35, 402, 577, 627)],
        21: [(10, 35, 140, 577, 309)],
        27: [(12, 35, 210, 577, 412)],
        28: [(12, 35, 210, 577, 412)],
        32: [(14, 35, 125, 577, 334)],
        37: [(16, 35, 90, 577, 223)],
    },
}


def words(node, out):
    if isinstance(node, list):
        if (
            len(node) == 2
            and isinstance(node[0], list)
            and len(node[0]) == 4
            and all(isinstance(v, (int, float)) for v in node[0])
            and isinstance(node[1], str)
        ):
            out.append((node[0], node[1]))
            return
        for child in node:
            words(child, out)


def page_lines(path):
    raw = path.read_text()
    data = json.loads(raw[raw.index("\n") + 1 :])
    result = []
    for line in data[3]:
        found = []
        words(line, found)
        text = " ".join(word for _, word in found).strip()
        if text:
            # JSON boxes are [y, x, height, width].
            result.append((line[0], text))
    return result


def split_options(text):
    matches = list(re.finditer(r"(?<![A-Za-z0-9])([A-D])\.\s*", text))
    if not matches or matches[0].start() > 3:
        return []
    parts = []
    for i, match in enumerate(matches):
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        parts.append((match.group(1), text[match.end():end].strip()))
    return parts


def clean_text(text):
    replacements = {
        "o n ": "on ",
        "after - school": "after-school",
        "Monday- Friday": "Monday–Friday",
        "120 m x 91 m": "120 m × 91 m",
        "(3x + 5y -29)2": "(3x + 5y − 29)²",
        "(5x + 3y - 27)2": "(5x + 3y − 27)²",
        "2100/m2": "2100/m²",
        "2400/m2": "2400/m²",
        "12.50 cm2": "12.50 cm²",
        "40.50 cm2": "40.50 cm²",
        "56.25 cm2": "56.25 cm²",
        "59.50 cm2": "59.50 cm²",
        "1 m3": "1 m³",
        "(Take π as 22 7 .)": "(Take π as 22/7.)",
        "was 8 3 of Jay's": "was 8/3 of Jay's",
        "was 6 5 of Khushi's": "was 6/5 of Khushi's",
        "4 # 2 = 14 3 # 3 = 6 5 # 4 = 21": "4 # 2 = 14; 3 # 3 = 6; 5 # 4 = 21.",
        "a- p": "a–p",
    }
    for old, new in replacements.items():
        text = text.replace(old, new)
    text = re.sub(r"\s+", " ", text).strip()
    text = text.replace("''", "“", 1) if text.count("''") == 1 else text
    # Convert the remaining paired double-apostrophe quotes.
    while "''" in text:
        text = text.replace("''", "“", 1)
        if "''" in text:
            text = text.replace("''", "”", 1)
        else:
            text = text + "”"
    return text


def parse_paper(paper):
    questions = {
        n: {"stem": [], "options": {letter: [] for letter in "ABCD"}}
        for n in range(1, 41)
    }
    current = None
    option = None
    for page in range(1, max(QPAGE[paper]) + 1):
        for (y, x, h, w), text in page_lines(SRC / f"{paper}-page-{page:02d}.json"):
            if re.fullmatch(r"\d+ of \d+", text):
                continue
            match = re.match(r"^(\d{1,2})(?:\s+|$)(.*)", text)
            if x < 60 and match:
                number = int(match.group(1))
                if 1 <= number <= 40 and (current is None or number == current + 1):
                    current = number
                    option = None
                    rest = match.group(2).strip()
                    if rest:
                        questions[number]["stem"].append(rest)
                    continue
            if current is None:
                continue
            parts = split_options(text)
            if parts:
                for letter, body in parts:
                    questions[current]["options"][letter].append(body)
                    option = letter
                continue
            if option:
                questions[current]["options"][option].append(text)
            else:
                questions[current]["stem"].append(text)

    result = []
    for number in range(1, 41):
        item = questions[number]
        stem = clean_text(" ".join(item["stem"]))
        options = [clean_text(" ".join(item["options"][letter])) for letter in "ABCD"]
        if not stem or any(not option for option in options):
            raise SystemExit(f"{paper} Q{number}: incomplete extraction")
        result.append({"q": stem, "options": options})
    return result


questions = {paper: parse_paper(paper) for paper in ("paper1", "paper2")}
(OUT / "questions.json").write_text(json.dumps(questions, ensure_ascii=False, separators=(",", ":")))

# Crop only the official visual regions. This keeps diagrams readable without
# turning the exam back into a PDF page viewer.
scale_x = 1000 / 612
scale_y = 1294 / 792
figures = {"paper1": {}, "paper2": {}}
for paper, items in CROPS.items():
    for number, crops in items.items():
        figures[paper][str(number)] = []
        for index, (page, left, top, right, bottom) in enumerate(crops, 1):
            source = SRC / f"{paper}-page-{page:02d}.webp"
            target = OUT / f"{paper}-q{number:02d}-{index}.webp"
            x = round(left * scale_x)
            y = round(top * scale_y)
            width = round((right - left) * scale_x)
            height = round((bottom - top) * scale_y)
            subprocess.run(
                [
                    "convert",
                    str(source),
                    "-crop",
                    f"{width}x{height}+{x}+{y}",
                    "+repage",
                    "-strip",
                    "-quality",
                    "82",
                    str(target),
                ],
                check=True,
            )
            figures[paper][str(number)].append(f"assets/exam/{target.name}")

(OUT / "figures.json").write_text(json.dumps(figures, separators=(",", ":")))
print(
    f"Built {sum(len(v) for v in questions.values())} questions and "
    f"{sum(len(v) for p in figures.values() for v in p.values())} figure crops"
)
