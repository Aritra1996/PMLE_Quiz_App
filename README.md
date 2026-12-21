# 2026 Google Cloud PMLE Cram Session — Study Hub

An interactive, static study portal for the **Google Cloud Professional Machine Learning Engineer (PMLE)** exam, organizing 73 chapter briefings into 6 structured modules.

## Features

- **Smart Next-Chapter Recommendation:** Automatically recommends Chapter 01 when starting out, and advances to the next uncompleted chapter as you mark chapters complete.
- **6 Study Modules:**
  1. Foundations & Core ML Concepts (Ch. 01–12)
  2. Training Infrastructure, Evaluation & MLOps (Ch. 13–22)
  3. Google Cloud Data, Compute & Security (Ch. 23–39)
  4. Pre-Trained APIs, Gemini & GenAI (Ch. 40–47)
  5. Vertex AI Lifecycle, Serving & Agents (Ch. 48–68)
  6. BigQuery ML & Exam Scenarios (Ch. 69–73)
- **Integrated Reader:** Read chapters inline with `Prev` / `Next`, `Complete & Next`, `Quiz Chapter`, and keyboard navigation (`ArrowLeft`, `ArrowRight`, `Escape`).
- **Quizzes & Weak-Area Analytics (229 Questions across 73/73 Chapters):**
  - **Overall Mock Test:** Configurable length (10, 20, 40, or all 229 questions) with optional weak-area prioritization.
  - **Section-Wise & Chapter-Wise Tests:** Launch quizzes for any of the 6 study modules or any individual chapter (01–73) directly from the Quizzes tab, module header, chapter card, or reader bar.
  - **Retry Wrong Answers:** Re-test previously missed questions **overall**, **section-wise**, or **chapter-wise**, toggling between **Unresolved** (cleared once answered correctly) and **Ever Missed**.
  - **Practice & Exam Modes:** Choose instant feedback with explanations (**Practice Mode**) or end-of-test scoring (**Exam Mode**).
  - **Weak-Area Diagnostics:** Color-coded readiness cards (`Weak <60%`, `Needs Review 60–79%`, `Strong ≥80%`, `Not Tested`) for every section and weakest chapters, with one-click **Read Chapter** and **Practice** links.
  - **Backup & Restore:** Export or import study progress and quiz history as a single JSON file, or reset with a confirmation dialog.
- **Search, Filters & Dark Mode:** Filter by `All`, `Remaining`, or `Completed`, search by title/number, and toggle light/dark themes.
- **100% Static:** Works on GitHub Pages, any static host, or directly via `file://`.

## How Progress Is Stored

User progress, quiz history, per-question statistics, and theme preference are saved locally in the browser's `localStorage` (`pmle_completed_chapters_v1`, `pmle_quiz_state_v1`, and `pmle_theme_v1`). No backend or database is required; use **Export Progress** / **Import Progress** inside the Quizzes tab to back up or move your history across browsers or devices.

## Local Development

Serve locally with live chapter manifest updates:

```bash
python3 build_site.py --serve
```

Then open `http://localhost:8000/`.

If you add or rename HTML files in `pmle_site_pages/` or edit quiz JSON files in `quiz_data/mod_*.json`, regenerate `manifest.json`, `manifest.js`, `quiz_data/questions.json`, and `quiz_data/questions.js` (and run schema validation) before pushing:

```bash
python3 build_site.py
```

## Deploying to GitHub Pages

1. Create a new repository on GitHub.
2. Push this directory to the `main` branch:
   ```bash
   git add .
   git commit -m "Initial commit: PMLE Study Hub"
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
5. Your site will be live at `https://<your-username>.github.io/<your-repo>/`.
