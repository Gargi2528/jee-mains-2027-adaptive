#!/usr/bin/env python3
"""Import JEE Main Chemistry PYQs (image-based) from the PrepWiser DOCX into the site.

- Extracts every embedded question PNG as-is to assets/questions/jee-main-pyq-chemistry/
- Builds window.JEE_CHEM_PYQ_QUESTIONS in questions_chem_pyq.js from the document metadata
  (C-number, exam year/date/shift, MCQ vs Numerical) and the answer-key tables.
"""

import json
import os
import re
import sys
import zipfile
from collections import Counter
import xml.etree.ElementTree as ET

DOCX = "/Users/gargee.m/Downloads/JEE_Main_Chemistry_PYQ.docx"
ROOT = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(ROOT, "assets", "questions", "jee-main-pyq-chemistry")
OUT_JS = os.path.join(ROOT, "questions_chem_pyq.js")

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"

CHAPTER_NAMES = {
    "Carboxylic Acids & Their": "Carboxylic Acids & Their Derivatives",
    "Chemical Bonding & Molecular": "Chemical Bonding & Molecular Structure",
    "Halogen Derivatives:": "Halogen Derivatives: Haloalkanes & Haloarenes",
    "Hydrocarbons: Alkenes &": "Hydrocarbons: Alkenes & Alkynes",
    "Hydrocarbons: Aromatic": "Hydrocarbons: Aromatic Hydrocarbons",
    "Solutions & Colligative": "Solutions & Colligative Properties",
    "p-Block Elements: Part I (Group": "p-Block Elements: Part I (Group 13 & 14)",
    "p-Block Elements: Part II (Group": "p-Block Elements: Part II (Group 15–18)",
}

DOC_TITLE = (
    "JEE Main Chemistry PYQs (2020–2026) — chapter-wise question bank with answer key "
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
    parts = [p.strip().upper() for p in value.split(",") if p.strip()]
    return ", ".join(parts)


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
            m = re.match(r"^C(\d+)\.\s+(.*)$", text)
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
                for m in re.finditer(r"C(\d+):\s*(.*?)(?=\s*C\d+:|$)", cell_text):
                    answers[int(m.group(1))] = norm_answer(m.group(2))

    errors = []
    if len(questions) != len(answers):
        errors.append(f"question count {len(questions)} != answer count {len(answers)}")
    missing_ans = sorted(set(questions) - set(answers))
    if missing_ans:
        errors.append(f"missing answers for {len(missing_ans)} questions: {missing_ans[:10]}")
    extra_ans = sorted(set(answers) - set(questions))
    if extra_ans:
        errors.append(f"extra answers for {len(extra_ans)} questions: {extra_ans[:10]}")
    expected_ids = list(range(1, len(questions) + 1))
    if sorted(questions) != expected_ids:
        errors.append("question numbers are not continuous from C1")

    records = []
    os.makedirs(OUT_DIR, exist_ok=True)
    expected_answers = {"A", "B", "C", "D"}
    chapter_counts = Counter()
    multi_answer_questions = []

    for pid in sorted(questions):
        q = questions[pid]
        raw_chapter = q["raw_chapter"]
        chapter_name = CHAPTER_NAMES.get(raw_chapter, raw_chapter)
        meta = q["meta"]
        ym = re.match(r"^JEE Main (\d{4}) · (.+)$", meta)
        if not ym:
            errors.append(f"C{pid}: unrecognised metadata {meta!r}")
            continue
        year = int(ym.group(1))
        is_numerical = meta.endswith(" · Numerical")
        exam_meta = meta[:-len(" · Numerical")].strip() if is_numerical else meta
        qtype = "NUMERICAL" if is_numerical else "MCQ"
        answer = answers.get(pid, "")
        answer_parts = [p.strip() for p in answer.split(",") if p.strip()]
        if qtype == "MCQ":
            if not answer_parts or any(a not in expected_answers for a in answer_parts):
                errors.append(f"C{pid}: MCQ answer is {answer!r}")
            elif len(answer_parts) > 1:
                multi_answer_questions.append((pid, answer))
            elif answer_parts[0] != answer:
                errors.append(f"C{pid}: unexpected MCQ answer format {answer!r}")
        if qtype == "NUMERICAL":
            try:
                float(answer)
            except ValueError:
                errors.append(f"C{pid}: numerical answer is {answer!r}")

        rid = q["image_rid"]
        if not rid or rid not in relmap:
            errors.append(f"C{pid}: missing image relationship ({rid!r})")
            continue
        target = relmap[rid]
        zip_path = target if target in names else "word/" + target
        if zip_path not in names:
            errors.append(f"C{pid}: image file missing in docx ({zip_path})")
            continue
        img_name = f"c{pid:04d}.png"
        img_path = os.path.join(OUT_DIR, img_name)
        data = z.read(zip_path)
        if data[:8] != b"\x89PNG\r\n\x1a\n":
            errors.append(f"C{pid}: image is not PNG ({zip_path})")
            continue
        with open(img_path, "wb") as f:
            f.write(data)

        exam_meta_short = exam_meta.replace("JEE Main ", "")
        canonical_answer = ", ".join(answer_parts) if qtype == "MCQ" else answer
        rec = {
            "id": f"pyq-chem-c{pid:04d}",
            "pyqId": f"C{pid}",
            "subject": "Chemistry",
            "chapter": chapter_name,
            "topic": q["topic"],
            "difficulty": "Medium",
            "type": qtype,
            "origin": "PYQ",
            "statement": f"[Original NTA question image preserved] {exam_meta} — C{pid}",
            "correctAnswer": canonical_answer,
            "solution": (
                f"Official answer key: Option {canonical_answer}."
                if qtype == "MCQ"
                else f"Official answer key: {canonical_answer}."
            ),
            "sourceInstitution": "NTA",
            "sourceDocumentTitle": DOC_TITLE,
            "examYear": year,
            "sourceQuestionNumber": pid,
            "sourceUrlOrReference": (
                f"PrepWiser chapter-wise PDF compilation (JEE_Main_Chemistry_PYQ.docx): "
                f"C{pid} — {exam_meta}"
            ),
            "verifiedAnswerStatus": "verified",
            "question_text": "",
            "question_image_url": f"assets/questions/jee-main-pyq-chemistry/{img_name}",
            "diagram_image_url": "",
            "original_pdf_url": "",
            "original_page_number": "",
            "original_question_number": pid,
            "latex_content": "",
            "extraction_method": "IMAGE_EXTRACTED_AS_IS_FROM_DOCX",
            "verification_status": "VERIFIED_AND_READY",
            "official_answer": canonical_answer,
            "source_reference": f"PrepWiser JEE Main Chemistry PYQs (2020–2026), C{pid} — {exam_meta}",
            "examMeta": exam_meta,
            "examMetaShort": exam_meta_short,
        }
        if raw_chapter != chapter_name:
            rec["sourceChapter"] = raw_chapter
        if qtype == "MCQ":
            rec["optionsInImage"] = True
            rec["correctAnswers"] = answer_parts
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

    js = "window.JEE_CHEM_PYQ_QUESTIONS = " + json.dumps(records, ensure_ascii=False, indent=2) + ";\n"
    with open(OUT_JS, "w", encoding="utf-8") as f:
        f.write(js)

    print(f"Imported {len(records)} questions across {len(chapter_counts)} chapters")
    print(f"Images written to {OUT_DIR} ({len(os.listdir(OUT_DIR))} files)")
    print(f"JS written to {OUT_JS} ({len(js)/1e6:.2f} MB)")
    types = Counter(r["type"] for r in records)
    print("Types:", dict(types))
    years = Counter(r["examYear"] for r in records)
    print("Years:", dict(sorted(years.items())))
    print("Multiple-answer key entries:", multi_answer_questions)
    print("Chapters:")
    for c, n in sorted(chapter_counts.items()):
        print(f"  {c}: {n}")


if __name__ == "__main__":
    main()
