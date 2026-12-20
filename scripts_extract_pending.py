#!/usr/bin/env python3
"""Deterministic extraction/verification pipeline for pending NTA questions.

No LLM/external AI API. Uses local tools only when available:
- PyMuPDF (fitz) for PDF text/image extraction
- Tesseract/pytesseract for OCR
- Apple Vision OCR fallback on macOS (local binary)
- Optional Mathpix (only if MATHPIX_APP_ID/MATHPIX_APP_KEY env vars are set; not required)

It NEVER marks questions fully verified. Admin approval is required.
"""
import json, os, re, subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MANIFEST = json.loads((ROOT/'assets/questions/nta-2026-04-02-s1/manifest.json').read_text())
QMAP = {x['questionNumber']: x for x in json.loads(Path('/var/folders/6_/tbr49h7x50s97dl86xb6p6940000gp/T/opencode/jeemains-sources/qmap.json').read_text())}
QS = json.loads((ROOT/'questions.js').read_text().replace('window.JEE_QUESTIONS = ','').rstrip().rstrip(';'))
PDF = Path('/var/folders/6_/tbr49h7x50s97dl86xb6p6940000gp/T/opencode/jeemains-sources/jee2026_apr02_s1.pdf')
OCR_BIN = '/var/folders/6_/tbr49h7x50s97dl86xb6p6940000gp/T/opencode/jeemains-sources/ocr'

def ocr_image(png_path):
    # Prefer pytesseract if available
    try:
        import pytesseract
        from PIL import Image
        txt = pytesseract.image_to_string(Image.open(png_path))
        return [l.strip() for l in txt.splitlines() if l.strip()]
    except Exception:
        pass
    # Fallback: Apple Vision OCR via local binary
    from PIL import Image, ImageEnhance
    img=Image.open(png_path).convert('L')
    img=img.resize((img.size[0]*3,img.size[1]*3), Image.LANCZOS)
    img=ImageEnhance.Contrast(img).enhance(1.8)
    img=ImageEnhance.Sharpness(img).enhance(2.0)
    with tempfile.TemporaryDirectory() as td:
        pdf=os.path.join(td,'q.pdf'); img.convert('RGB').save(pdf)
        r=subprocess.run([OCR_BIN,pdf,'1','1'],capture_output=True,text=True)
    lines=[]
    for line in r.stdout.splitlines():
        line=line.strip()
        if not line or line.startswith('--- page'): continue
        if 'Question Mandatory' in line or 'Question Number :' in line or 'Question Label' in line or line=='Options': continue
        if re.fullmatch(r'\d{6,}\.?', line): continue
        if re.fullmatch(r'691121\d+\.?', line): continue
        lines.append(line)
    return lines

def pdf_page_text(page_num):
    try:
        import fitz
        doc=fitz.open(PDF)
        return doc[page_num-1].get_text('text')
    except Exception:
        return ''

def run(limit=None):
    reviews={}; report=[]
    pending=[q for q in QS if q.get('verification_status')!='VERIFIED_AND_READY']
    for q in pending:
        n=q['sourceQuestionNumber']
        if limit and n not in limit: continue
        m=next(x for x in MANIFEST if x['questionNumber']==n)
        img=ROOT/'assets/questions/nta-2026-04-02-s1'/m['image']
        lines=ocr_image(img)
        raw='\n'.join(lines)
        stmt_lines=[]; opts=[]; cur=None
        opt_re=re.compile(r'^(\(?[A-D1-4]\)?[.)])\s*(.*)$')
        for ln in lines:
            mm=opt_re.match(ln)
            if mm:
                if cur: opts.append(cur)
                cur={'id':mm.group(1).strip('().) '),'text':mm.group(2).strip()}
            else:
                if cur is None: stmt_lines.append(ln)
                elif cur and len(opts)<3: cur['text']=(cur['text']+' '+ln).strip()
                else:
                    if len(opts)>=3 and cur: cur['text']=(cur['text']+' '+ln).strip()
                    else: stmt_lines.append(ln)
        if cur: opts.append(cur)
        mapped=[]
        for i,o in enumerate(opts[:4]):
            oid=o['id'];
            if oid in {'1','2','3','4'}: oid=['A','B','C','D'][int(oid)-1]
            mapped.append({'id':oid,'text':o['text']})
        stmt=' '.join(stmt_lines).strip()
        answer_key=QMAP.get(n,{}).get('answer')
        answer_match = str(answer_key)==str(q.get('official_answer') or q.get('correctAnswer')) and bool(answer_key)
        math_like = bool(re.search(r'[=^_{}\\]|sqrt|sin|cos|tan|log|lim|int|sum|frac|matrix|det|pi|theta|alpha|beta|gamma|lambda|mu|delta|vec|\d+\s*/\s*\d+', raw, re.I))
        looks_incomplete = len(stmt)<25 or (q['type']=='MCQ' and len(mapped)<4) or len(raw)<20
        extraction_status = 'EXTRACTION_VERIFIED' if (raw.strip() and not looks_incomplete and not math_like) else 'MANUAL_REVIEW'
        answer_status = 'ANSWER_KEY_MATCHED' if answer_match else 'MANUAL_REVIEW'
        page_text = pdf_page_text(q.get('original_page_number') or m.get('page'))
        issues=[]
        if not raw.strip(): issues.append('OCR produced no readable text.')
        if looks_incomplete: issues.append('OCR text appears incomplete for this question image.')
        if q['type']=='MCQ' and len(mapped)<4: issues.append(f'Only {len(mapped)} option(s) detected; 4 expected.')
        if math_like: issues.append('Mathematical notation detected; deterministic OCR may be unreliable.')
        if q.get('diagram_image_url'): issues.append('Diagram/figure present; diagram labels require manual visual check.')
        issues.append('No LLM/vision-language model used. No independent solution computed.')
        issues.append('Admin must compare with original image/PDF before approval.')
        reviews[q['id']] = {
            'status':'MANUAL_EXPERT_REVIEW', # never fully verified automatically
            'confidence':'low',
            'extractionStatus':extraction_status,
            'answerKeyStatus':answer_status,
            'extractedQuestion':stmt,'extractedOptions':mapped if q['type']=='MCQ' else [],
            'extractedMath':[],'diagramNotes':'Original image/diagram preserved; manual visual verification required.',
            'issues':issues,
            'officialAnswer':answer_key or q.get('official_answer') or q.get('correctAnswer'),
            'independentlyCalculatedAnswer':'Not computed (no external AI/solver used).',
            'answerComparison':f"Official NTA final key: {answer_key}. Mapped answer field: {q.get('official_answer') or q.get('correctAnswer')}. {'Match.' if answer_match else 'Mismatch/uncertain.'} Independent answer not computed.",
            'rawOcrText':raw,
            'pdfPageTextSnippet':(page_text[:600] if page_text else ''),
            'explanation':{'label':'Deterministic extraction note (not official NTA solution)','correctAnswer':f"{answer_key or q.get('official_answer') or q.get('correctAnswer')} (official NTA final answer key)",'steps':['Compare extracted OCR text with the original question image/PDF page.','Fix any missing/incorrect math symbols, units, options, or diagram labels.','Confirm the official NTA final answer key reference.','Approve only after the full checklist passes.'],'concept':'Not auto-solved (deterministic pipeline only).','whyOthersIncorrect':'Not auto-generated.','commonMistakes':'OCR often misreads subscripts/superscripts/fractions/Greek letters and misses diagrams.','shortestMethod':'Manual visual verification against original image + official answer key.'}
        }
        report.append({'q':n,'id':q['id'],'subject':q['subject'],'type':q['type'],'extractionStatus':extraction_status,'answerKeyStatus':answer_status,'final':'MANUAL_REVIEW','ocrChars':len(raw),'optionsDetected':len(mapped),'mathLike':math_like,'hasDiagram':bool(q.get('diagram_image_url'))})
    return report,reviews

if __name__=='__main__':
    import argparse
    ap=argparse.ArgumentParser(); ap.add_argument('--only', help='comma-separated question numbers')
    args=ap.parse_args()
    limit=set(int(x) for x in args.only.split(',')) if args.only else None
    report,reviews=run(limit)
    Path(ROOT/'ai-reviews.js').write_text('window.JEE_AI_REVIEWS = ' + json.dumps(reviews, ensure_ascii=False, indent=2) + ';\n')
    Path(ROOT/'verification-report-nta-2026-04-02-s1.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(json.dumps({'count':len(report),'extractionVerified':sum(1 for r in report if r['extractionStatus']=='EXTRACTION_VERIFIED'),'answerKeyMatched':sum(1 for r in report if r['answerKeyStatus']=='ANSWER_KEY_MATCHED'),'manualReview':sum(1 for r in report if r['final']=='MANUAL_REVIEW')}, ensure_ascii=False))
