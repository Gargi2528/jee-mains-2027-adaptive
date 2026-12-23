# JEE Main 2027 Adaptive Mock Test Platform

Browser-based JEE Main exam platform with:

- Dashboard, test configuration, realistic exam UI, result analysis, history.
- Subject/mode/chapter selection, configurable JEE pattern.
- Timer, autosave, navigation palette, Mark for Review, Clear Response, submit confirmation, auto-submit.
- Score, negative marking, subject/chapter/difficulty analysis, detailed solutions and mistake categories.
- Persistent localStorage history and adaptive question selection for later tests.

## Run

```bash
cd /Users/gargee.m/agents/jeemains
python3 -m http.server 8080
```

Open `http://localhost:8080/`.

## Share with a GitHub link

This is a static site, so GitHub Pages can host it directly:

1. Create a GitHub repository and push these files to its `main` branch.
2. In the repository, open **Settings → Pages → Build and deployment**.
3. Set **Source** to **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` will publish the site automatically after each push.
5. Share the Pages URL shown in the repository (usually `https://<username>.github.io/<repo>/`).

Each student's attempts and progress are stored in their own browser using `localStorage`. Sharing the link lets each person start the app and keep their own record on that device/browser. Records do not sync across devices or browsers; a backend with login would be needed for that.

## Question authenticity policy

`questions.js` is the verified question bank (NTA 2026-04-02 Shift 1 paper). `questions_pyq.js` holds the 3,980 image-based JEE Main Physics PYQs (2020–2026), `questions_chem_pyq.js` holds the 3,659 image-based JEE Main Chemistry PYQs (2020–2026), and `questions_math_pyq.js` holds the 3,954 image-based JEE Main Mathematics PYQs (2020–2026), all imported from the PrepWiser chapter-wise compilations. Each question image is stored as-is under `assets/questions/jee-main-pyq-physics/`, `assets/questions/jee-main-pyq-chemistry/`, or `assets/questions/jee-main-pyq-mathematics/` and the official answer key is mapped to options/numeric answers. Every active question must include the original statement or question image, original options where applicable, source institution, source document title, examination/publication year, chapter, topic, original question number, source URL/reference, verified answer status and a solution.

The app rejects any question that does not satisfy those fields. Only official NTA papers/answer keys or identifiable material from established JEE institutes are permitted. AI-generated questions, invented PYQ labels, invented years/shifts and unverified internet questions are blocked.

If a selection has too few verified questions, the test is shortened and never filled with generated content. For production, move the bank/evaluation server-side and use authenticated persistent storage.
