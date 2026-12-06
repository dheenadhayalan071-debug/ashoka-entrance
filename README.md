# Ashoka Sprint

A **personal, short-lived, phone-first** preparation room for one student's Ashoka Aptitude Assessment (AAA) and On-the-Spot Essay (OSE). The current mode is **Last 30**: a calm, 30-minute pre-exam sequence with a persistent timer and a hard stop. It is intentionally not a product or a long-term codebase, and is not affiliated with Ashoka University. After the assessment window, archive or delete it.

## Live app (Vercel)

Production URL: **<https://ashoka-entrance.vercel.app>**

Vercel serves the repository as a static site with no build command. `index.html` is the root entry point and must stay byte-identical to `Ashoka-Sprint.html` (a regression test enforces this). `vercel.json` also rewrites `/` to `/Ashoka-Sprint.html`, and the direct file URL `/Ashoka-Sprint.html` works. This avoids Vercel's `404 NOT_FOUND` when no root `index.html` is present and directory listing is disabled.

## Open the app

Open **`Ashoka-Sprint.html`** directly in a current browser. There is no server, account, analytics or required runtime network dependency. The only optional network feature is Groq in the AI coach.

- Works from `file://` or any static host.
- Opens on a dedicated **Home** landing page for **Last 30**, with direct access to the formula sheet, reasoning/pacing review, one paragraph repair and five-card rapid recall. A consistent **Back** control retraces in-app pages, while the **Home** shortcut returns to the landing page. Back closes resource readers/page previews first; active CBT and timed-essay screens keep safe, clearly labelled exits.
- The complete phone workflow remains available: adaptive Maths lab, computer-based Exam hall, official figures, question palette, timer, review, paragraph-repair gym, active-recall deck, optional AI coach, error boss and final sheet. The Last 30 path deliberately avoids mocks, new chapters and full essays.
- Essay preparation no longer requires a full essay tonight. The default Paragraph repair mode teaches diagnosis through short weak-to-strong paragraph comparisons; the from-zero guide, annotated sample, sentence starters and all ten official prompt breakdowns remain available.
- All official resource text and all 35 paper pages are embedded for offline use.
- Progress, essays, notes and checklists stay in this browser's `localStorage`. A Groq key, if supplied, stays only in `sessionStorage` and is never included in exports.
- Use **Final sheet → Export progress** regularly. Import replaces current progress after confirmation.
- On a phone, use the same browser/profile each time; private browsing and some file previews may not persist storage.

## Last 30 · the only current to-do list

The final pre-exam path is deliberately limited to **six calm moves**:

| Task | Time | Purpose |
| --- | ---: | --- |
| Settle + read the rules | 3 min | Water, documents, two sections and a slow breath |
| Maths formula sweep | 7 min | Final-sheet triggers only; no fresh questions |
| Reasoning traps + pacing | 5 min | Assumptions, sampling, causation and 55/80/90-minute checkpoints |
| One paragraph rescue | 7 min | One diagnosis and one stronger paragraph—no full essay |
| Five-card rapid recall | 5 min | Answer five cards out loud, then stop automatically |
| Logistics + hard stop | 3 min | Hall ticket, ID, route, reporting time and screen away |

The total is exactly **30 minutes**, with a persistent 30-minute timer and no buffer. If a task runs long, skip it. `totalCount()` still covers six tasks; legacy task keys remain accepted in old backups. The deeper practice areas remain available outside this final path, but are no longer the default recommendation.

## Adaptive Maths lab and full-mock preparation (outside Last 30)

The Maths lab begins with an unknown baseline rather than assuming a chapter list. Its 30 original questions are exam-level, cover four skill areas and include worked methods. A ten-question diagnostic samples all four areas; subsequent questions adapt by skill, level, prior misses and clean-hit streaks. Boss battles target the weakest category found by the scan. Results show per-skill leaks, best streak and the next action. The full mock remains in the CBT Exam hall with 40 official Paper 2 questions, a 90-minute clock, real palette, review states, official key and 30-minute essay handoff. Review feeds wrong, blank and uncertain answers into the Error boss.

## AI tab: Groq optional, offline coach built in

The **AI coach** works without a key using a transparent, rule-based offline coach for next actions, Socratic maths prompts, oral quizzes, mock recovery, paragraph checks and exam-morning logistics. For free-form answers, a user can paste a Groq key into the AI tab and select **Test connection** to verify the key and selected model. The browser calls `https://api.groq.com` directly; the CSP permits only that network endpoint. The key is stored in session storage, never in source code, app state, backups or chat. Groq's free-tier availability/limits are controlled by Groq; any error falls back to the built-in coach, so preparation never depends on the API.

## Computer-based Exam hall

The **Exam hall** tab is a real exam environment, not a PDF page with an answer grid underneath. It opens a general-instructions screen, then runs one official question per screen with the CBT controls a candidate expects:

- Candidate header, section label, marks and a persistent 90-minute countdown.
- One question at a time with its official diagram/figure cropped from the paper.
- **Save & Next**, **Mark for Review & Next**, **Clear Response**, question palette and **Submit Test**.
- Palette states for not visited, not answered, answered, and marked for review (including answered-and-marked).
- Direct question-number navigation, mobile sticky controls, and a distraction-free layout that hides study navigation while the exam is running.
- Automatic handoff to the 30-minute On-the-Spot Essay after aptitude; the mock essay has **Save & exit**.

Papers 1 and 2 are separate 40-question CBT exams. Paper 1 uses Paper 1's official key; Paper 2 uses Paper 2's key. Old mock history without a `paper` field remains Paper 2-compatible. The original 35 official paper pages are still embedded for in-app review and resources; they are no longer shown as the live exam screen, so a candidate sees one question at a time just as in a CBT. Review and error-notebook entries reopen the original embedded question/figure page without a new tab.

The 90-minute aptitude deadline is absolute and continues across reloads/backgrounding. No PDF, browser tab, external viewer or computer is needed.

## Resource availability (checked 4 Dec 2026)

The app previously depended on links that had to be opened manually. All official resources were re-checked and are now embedded. The paper pages were extracted through Google's PDF renderer because the official host blocks unattended downloads in this environment; the text and answer keys come from the official PDFs.

| Resource | Official URL | Status | In app |
| --- | --- | --- | --- |
| Admissions process and rules | <https://www.ashoka.edu.in/undergraduate-programme-holistic-admissions-and-process/> | Reachable | Offline summary + original link |
| AAA Sample Paper 1 | <https://www.ashoka.edu.in/wp-content/uploads/2026/09/Sample-Question-Paper-1-Ashoka-Aptitude-Assessment-AAA-AU-Admissions.pdf> | Reachable, 17 pages | In-app exam (16 question pages + key) + offline text |
| AAA Sample Paper 2 | <https://www.ashoka.edu.in/wp-content/uploads/2026/09/Sample-Question-Paper-2-Ashoka-Aptitude-Assessment-AAA-AU-Admissions.pdf> | Reachable, 18 pages | In-app exam (17 question pages + key) + offline text |
| OSE sample prompts | <https://www.ashoka.edu.in/wp-content/uploads/2026/10/On-the-Spot-Essay-Sample-Prompts.pdf> | Reachable | All 10 prompts + original link |
| OSE sample responses | <https://www.ashoka.edu.in/wp-content/uploads/2026/10/On-the-Spot-Essay_-Sample-Prompts-and-Responses.pdf> | Reachable | Both sample essays + original link |
| Personal Google Drive folder | `https://drive.google.com/drive/folders/1WAG6gbgZwwn8uCtc9nhp7BGzSgVxXwGS` | Redirects to Google sign-in; not publicly readable | Personal link only; not a dependency |

Papers open through **Attend in app** under **Resources & setup**; the offline text remains available as a lightweight reading/backup copy. Original links are secondary and are not required for preparation. Paper 2's offline text includes its final answer key, so stop before that section during the rehearsal.

Use **Download text pack** in the app to save the resource text, or save the HTML file itself for fully offline use with figures.

## What changed in this revision

- Added the **Home** landing page and global Back/Home navigation, including safe back controls in the CBT and timed essay, with tests for page history and overlay dismissal.
- Replaced the generic “e-exam” presentation with a dedicated **Exam hall** tab and a CBT-style, one-question-per-screen environment.
- Rebuilt both official papers as 80 structured CBT questions with 25 cropped official figures, realistic exam controls, question-palette states and instructions.
- Embedded all 35 official paper pages, including diagrams, with per-question page mapping and an in-app zoom/review viewer.
- Added Paper 1 to the exam workflow with its own official answer key while keeping Paper 2 as the default mock/rehearsal and backwards-compatible history.
- Rebuilt the current path as **Last 30**: six calm moves in exactly 30 minutes, a persistent countdown, five-card auto-stop recall and an explicit hard stop. The previous Final 180 mock/adaptive-practice workflow remains available outside the final-30 route.
- Added an optional Groq AI tab with an always-available offline coach, an explicit connection test and strict key handling.
- Added the colourful **Colour Quest** game layer: level companion HUD, six-node quest map, animated boss hits, XP/confetti rewards, colourful navigation and playful cards while keeping the live CBT screen calm and professional.
- Removed the mock's “borrow a computer” instruction; the phone workflow no longer depends on a desktop or downloaded PDF.
- Added an in-app exit for the timed essay and restored navigation after essay completion.
- Added beginner **How to write** and **Prompt breakdowns** tabs inside Essay Studio; every official prompt can be opened directly as a timed in-app practice essay.
- Preserved the earlier hardening: strict allowlist validation, safe corrupt-storage recovery, injection protection, corrected late-mock essay timing, Cloudflare/analytics removal, CSP, and the `findLast` fallback.
- Kept the app single-file and runtime-build-free on purpose: portability matters more than a framework or pipeline.

## Tests

No dependencies and no `npm install` required (Node 18+):

```bash
npm test
# or
node --test tests/*.test.js
```

The suite loads the actual HTML in a VM with a DOM/localStorage stub and covers validation, recovery, timer handoffs, both answer keys, CBT question/figure data, exam navigation and answer states, embedded page images, in-app review, legacy migration, compressed progress, adaptive maths, paragraph repair, active recall, offline/XSS-safe AI behaviour, the final sheet and the `findLast` fallback. CI runs the same command on pushes and pull requests.

For a browser-like smoke test of the phone workflow, the development sandbox also ran the app in JSDOM: open paper → begin → answer/flag → jump to a figure page → submit → essay → exit/finish → reopen question image → resource-shelf exam entry. This is not committed because it uses a temporary local JSDOM install.

## Re-embedding paper pages

The app itself has no build step. If the extracted page images are refreshed, regenerate the identical `Ashoka-Sprint.html` and `index.html` files with:

```bash
python3 scripts/build.py
```

The script reads `assets/extracted/paper1-page-*.webp` and `assets/extracted/paper2-page-*.webp`, embeds them as data URLs, and updates both entry points. It also embeds `assets/exam/questions.json` and the figure crops listed in `assets/exam/figures.json`. `assets/extracted/manifest.json` records the official PDF sources and page counts.

To rebuild the structured CBT data and figure crops from the extracted official page maps, run `python3 scripts/build_exam.py` before `python3 scripts/build.py`.

## Data model and recovery

The backup is a versioned JSON object (`version: 1`) containing `view`, `day`, `budget`, `tasks`, `history`, `active`, `essay`, `essays`, `notes`, `logistics`, `checks`, `rubric`, `lastResult`, and the optional `last30` timer. Import validates every field, rejects unknown task/checklist/rubric keys, and only accepts numeric IDs and bounded answer values. Active deadlines are absolute timestamps and continue after reload. Mock history also stores `paper` so review and error notes resolve the correct official key/page.

If storage is corrupt, the app resets to a clean state and shows a recovery notice. If storage is unavailable (private mode/restricted preview), it shows a session-only warning. In either case, export a backup before closing.

## Personal-use boundaries

- Unofficial practice questions and scores are not admissions predictions.
- The official sample papers and prompts belong to Ashoka University and are embedded only for this personal study window.
- Do not put private IDs, passwords, hall-ticket numbers or other sensitive data into the app; backups are plain JSON.
- The app does not call an AI service or grade essays. Its rubric is a self-review checklist only.
