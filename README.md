# JEE Main 2027 Adaptive Mock Test Platform

Browser-based JEE-style exam platform with:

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

## Question bank note

`questions.js` contains a curated demo bank of pattern-based JEE-style questions across Physics, Chemistry and Mathematics. They are not official NTA PYQs unless explicitly labeled `PYQ` with verified year/shift. Verify all questions, answers and the 2027 exam pattern against official NTA material before high-stakes preparation. For production, move the bank/evaluation server-side and use authenticated persistent storage.
