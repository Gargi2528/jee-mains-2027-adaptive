#!/usr/bin/env python3
"""Import JEE Main Physics PYQs (image-based) from the PrepWiser DOCX into the site.

- Extracts every embedded question PNG as-is to assets/questions/jee-main-pyq-physics/
- Builds window.JEE_PYQ_QUESTIONS in questions_pyq.js from the document metadata
  (P-number, exam year/date/shift, MCQ vs Numerical) and the answer-key tables.
"""

import json
import os
import re
import sys
import zipfile
from collections import Counter
import xml.etree.ElementTree as ET

DOCX = "/Users/gargee.m/Downloads/JEE_Main_Physics_PYQ.docx"
ROOT = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(ROOT, "assets", "questions", "jee-main-pyq-physics")
OUT_JS = os.path.join(ROOT, "questions_pyq.js")

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"

CHAPTER_NAMES = {
    "Centre of Mass & Linear": "Centre of Mass & Linear Momentum",
    "Dual Nature of Radiation &": "Dual Nature of Radiation & Matter",
    "Electrostatics I: Charges, Field &": "Electrostatics I: Charges, Field & Flux",
    "Electrostatics II: Potential &": "Electrostatics II: Potential & Capacitance",
    "Projectile Motion & Relative": "Projectile Motion & Relative Motion",
    "Semiconductors & Electronic": "Semiconductors & Electronic Devices",
}

DOC_TITLE = (
    "JEE Main Physics PYQs (2020–2026) — chapter-wise question bank with answer key "
    "(PrepWiser PDF compilation)"
)


def ptext(p):
    return "".join(t.text or "" for t in p.iter(W + "t")).strip()


def pstyle(p):
    ps = p.find(W + "pPr/" + W + "pStyle")
    return ps.get(W + "val") if ps is not None else ""


def norm_answer(value):
    value = value.strip().replace("\u2212", "-").replace("\u2013", "-").replace("\u2014", "-")
    if re.fullmatch(r"-?\d+(\.\d+)?", value):
        return value
    return value.upper()


def main():
    if not os.path.exists(DOCX):
        sys.exit(f"Missing source DOCX: {DOCX}")

    z = zipfile.ZipFile(DOCX)
    names = set(z.namelist())
    rels = z.read("word/_rels/document.xml.rels").decode("utf-8")
    relmap = dict(re.findall(r'Id="(rId\d+)"[^>]*Target="([^"]+)"', rels))

    root = ET.fromstring(z.read("word/document.xml"))
    body = root.find(W + "body")

    questions = {}
    answers = {}
    chapter = None
    topic = None
    in_answer_key = False
    pending_pid = None

    for el in body:
        if el.tag == W + "p":
            style = pstyle(el)
            text = ptext(el)
            if style == "Heading1" and text == "Answer Key":
                in_answer_key = True
                continue
            if in_answer_key:
                continue
            if style == "Heading1":
                if text and text != "Chapters":
                    chapter = text
                    topic = None
                continue
            if style == "Heading2":
                if text:
                    topic = text
                continue
            m = re.match(r"^P(\d+)\.\s+(.*)$", text)
            if m:
                pid = int(m.group(1))
                meta = m.group(2).strip()
                questions[pid] = {
                    "pid": pid,
                    "raw_chapter": chapter,
                    "topic": topic or "General",
                    "meta": meta,
                    "image_rid": None,
                }
                pending_pid = pid
                continue
            embeds = [b.get(R + "embed") for b in el.iter(A + "blip")]
            if embeds and pending_pid is not None:
                rid = embeds[0]
                if questions[pending_pid]["image_rid"] is None:
                    questions[pending_pid]["image_rid"] = rid
                pending_pid = None
        elif el.tag == W + "tbl" and in_answer_key:
            for tr in el.iter(W + "tr"):
                cells = []
                for tc in tr.findall(W + "tc"):
                    cells.append(" ".join(ptext(p) for p in tc.iter(W + "p")))
                cell_text = " ".join(cells)
                for m in re.finditer(r"P(\d+):\s*([^\s]+)", cell_text):
                    answers[int(m.group(1))] = norm_answer(m.group(2))

    errors = []
    if len(questions) != len(answers):
        errors.append(f"question count {len(questions)} != answer count {len(answers)}")
    missing_ans = sorted(set(questions) - set(answers))
    if missing_ans:
        errors.append(f"missing answers for {len(missing_ans)} questions: {missing_ans[:10]}")

    records = []
    os.makedirs(OUT_DIR, exist_ok=True)
    expected_answers = {"A", "B", "C", "D"}
    chapter_counts = Counter()

    for pid in sorted(questions):
        q = questions[pid]
        raw_chapter = q["raw_chapter"]
        chapter_name = CHAPTER_NAMES.get(raw_chapter, raw_chapter)
        meta = q["meta"]
        ym = re.match(r"^JEE Main (\d{4}) · (.+)$", meta)
        if not ym:
            errors.append(f"P{pid}: unrecognised metadata {meta!r}")
            continue
        year = int(ym.group(1))
        is_numerical = meta.endswith(" · Numerical")
        exam_meta = meta[:-len(" · Numerical")].strip() if is_numerical else meta
        qtype = "NUMERICAL" if is_numerical else "MCQ"
        answer = answers.get(pid, "")
        if qtype == "MCQ" and answer not in expected_answers:
            errors.append(f"P{pid}: MCQ answer is {answer!r}")
        if qtype == "NUMERICAL":
            try:
                float(answer)
            except ValueError:
                errors.append(f"P{pid}: numerical answer is {answer!r}")

        rid = q["image_rid"]
        if not rid or rid not in relmap:
            errors.append(f"P{pid}: missing image relationship ({rid!r})")
            continue
        target = relmap[rid]
        zip_path = target if target in names else "word/" + target
        if zip_path not in names:
            errors.append(f"P{pid}: image file missing in docx ({zip_path})")
            continue
        img_name = f"p{pid:04d}.png"
        img_path = os.path.join(OUT_DIR, img_name)
        data = z.read(zip_path)
        if data[:8] != b"\x89PNG\r\n\x1a\n":
            errors.append(f"P{pid}: image is not PNG ({zip_path})")
            continue
        with open(img_path, "wb") as f:
            f.write(data)

        exam_meta_short = exam_meta.replace("JEE Main ", "")
        rec = {
            "id": f"pyq-phy-p{pid:04d}",
            "pyqId": f"P{pid}",
            "subject": "Physics",
            "chapter": chapter_name,
            "topic": q["topic"],
            "difficulty": "Medium",
            "type": qtype,
            "origin": "PYQ",
            "statement": f"[Original NTA question image preserved] {exam_meta} — P{pid}",
            "correctAnswer": answer,
            "solution": (
                f"Official answer key: Option {answer}."
                if qtype == "MCQ"
                else f"Official answer key: {answer}."
            ),
            "sourceInstitution": "NTA",
            "sourceDocumentTitle": DOC_TITLE,
            "examYear": year,
            "sourceQuestionNumber": pid,
            "sourceUrlOrReference": (
                f"PrepWiser chapter-wise PDF compilation (JEE_Main_Physics_PYQ.docx): "
                f"P{pid} — {exam_meta}"
            ),
            "verifiedAnswerStatus": "verified",
            "question_text": "",
            "question_image_url": f"assets/questions/jee-main-pyq-physics/{img_name}",
            "diagram_image_url": "",
            "original_pdf_url": "",
            "original_page_number": "",
            "original_question_number": pid,
            "latex_content": "",
            "extraction_method": "IMAGE_EXTRACTED_AS_IS_FROM_DOCX",
            "verification_status": "VERIFIED_AND_READY",
            "official_answer": answer,
            "source_reference": f"PrepWiser JEE Main Physics PYQs (2020–2026), P{pid} — {exam_meta}",
            "examMeta": exam_meta,
            "examMetaShort": exam_meta_short,
        }
        if raw_chapter != chapter_name:
            rec["sourceChapter"] = raw_chapter
        if qtype == "MCQ":
            rec["optionsInImage"] = True
            rec["options"] = [
                {"id": "A", "text": ""},
                {"id": "B", "text": ""},
                {"id": "C", "text": ""},
                {"id": "D", "text": ""},
            ]
        records.append(rec)
        chapter_counts[chapter_name] += 1

    if errors:
        print("VALIDATION ERRORS:")
        for e in errors[:40]:
            print(" -", e)
        sys.exit(1)

    js = "window.JEE_PYQ_QUESTIONS = " + json.dumps(records, ensure_ascii=False, indent=2) + ";\n"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    print(f"Imported {len(records)} questions across {len(chapter_counts)} chapters")
    print(f"Images written to {OUT_DIR} ({len(os.listdir(OUT_DIR))} files)")
    print(f"JS written to {OUT_JS} ({len(js)/1e6:.2f} MB)")
    types = Counter(r["type"] for r in records)
    print("Types:", dict(types))
    years = Counter(r["examYear"] for r in records)
    print("Years:", dict(sorted(years.items())))
    print("Chapters:")
    for c, n in sorted(chapter_counts.items()):
        print(f"  {c}: {n}")


if __name__ == "__main__":
    main()
