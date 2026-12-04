# Ashoka Sprint

A **personal, short-lived, phone-first** preparation room for one student's Ashoka Aptitude Assessment (AAA) and On-the-Spot Essay (OSE) on **4–6 December 2026**. It is intentionally not a product, not a long-term codebase, and not affiliated with Ashoka University. After the assessment window, archive or delete it.

## Live app (Vercel)

Production URL: **<https://ashoka-entrance.vercel.app>**

Vercel serves the repository as a static site with no build command. `index.html` is the root entry point and must stay byte-identical to `Ashoka-Sprint.html` (a regression test enforces this). `vercel.json` also rewrites `/` to `/Ashoka-Sprint.html`, and the direct file URL `/Ashoka-Sprint.html` works. This avoids Vercel's `404 NOT_FOUND` when no root `index.html` is present and directory listing is disabled.

## Open the app

Open **`Ashoka-Sprint.html`** directly in a current browser. There is no server, account, analytics, or runtime network dependency.

- Works from `file://` or any static host.
- The complete phone workflow is in-app: official paper pages and figures, answer grid, timer, flagging, review, essay, error notebook and resources.
- Essay Studio includes a from-zero writing guide, a fully annotated beginner sample, sentence starters, and worked breakdowns of all ten official essay prompts.
- All official resource text and all 35 paper pages are embedded for offline use.
- Progress, essays, notes and checklists stay in this browser's `localStorage`.
- Use **Resources & setup → Export progress** regularly. Import replaces current progress after confirmation.
- On a phone, use the same browser/profile each time; private browsing and some file previews may not persist storage.

## The two-day plan

The roadmap is generated from the actual date and the available capacity, not a generic four-day schedule:

| Day | Default budget | Focus |
| --- | --- | --- |
| Thursday, 4 Dec 2026 | 4½ hours, adjustable 4–5 hours | Paper 1 in-app baseline, essay, review, two focused drills, visual practice and error retry |
| Friday, 5 Dec 2026 | 4 hours | One Paper 2 rehearsal, essay, careful review, one weak-skill drill and a stop/buffer |
| Saturday, 6 Dec 2026 | Exam logistics only | No new mock or material |

The budget controls on the roadmap recalculate the planned/buffer labels. `totalCount()` covers only the 19 preparation tasks; exam-day logistics are not counted as study work. A saved state from the earlier 3–6 Dec version is migrated to the new two-day plan without discarding history, notes or essays.

## Mobile exam environment

**Practice room → Open Paper 1 exam / Open Paper 2 exam** opens an instruction screen and then the in-app exam. It does not open a PDF, browser tab or external viewer.

- Official pages are embedded as WebP data URLs at 1000 px wide, so diagrams remain visible.
- The page map follows the official question layout; tap a page to zoom and rotate the phone for a wider view.
- A–D answer buttons, clear, flag, uncertainty, question grid, previous/next and page controls stay inside the app.
- The 90-minute aptitude deadline is absolute and continues across reloads/backgrounding.
- Submission starts the 30-minute essay inside the app. The mock essay has a **Save & exit** control; finishing it restores normal navigation.
- Review and error-notebook entries reopen the embedded question/figure page in an in-app viewer, not the original PDF.
- Paper 1 uses the Paper 1 official key and Paper 2 uses the Paper 2 official key. Old mock history without a `paper` field remains Paper 2-compatible.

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

- Replaced external PDF/browser-tab paper opening with a mobile in-app exam environment.
- Embedded all 35 official paper pages, including diagrams, with per-question page mapping and an in-app zoom/review viewer.
- Added Paper 1 to the exam workflow with its own official answer key while keeping Paper 2 as the default mock/rehearsal and backwards-compatible history.
- Rebuilt the roadmap around the real remaining capacity: 4–5 hours on 4 Dec and about 4 hours on 5 Dec, with adjustable budget controls and 19 preparation tasks.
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

The suite loads the actual HTML in a VM with a DOM/localStorage stub and covers validation, recovery, timer handoffs, both answer keys, page mapping, embedded page images, mobile exam controls, in-app review, legacy migration, progress, targeted drills, resources, and the `findLast` fallback. CI runs the same command on pushes and pull requests.

For a browser-like smoke test of the phone workflow, the development sandbox also ran the app in JSDOM: open paper → begin → answer/flag → jump to a figure page → submit → essay → exit/finish → reopen question image → resource-shelf exam entry. This is not committed because it uses a temporary local JSDOM install.

## Re-embedding paper pages

The app itself has no build step. If the extracted page images are refreshed, regenerate the identical `Ashoka-Sprint.html` and `index.html` files with:

```bash
python3 scripts/build.py
```

The script reads `assets/extracted/paper1-page-*.webp` and `assets/extracted/paper2-page-*.webp`, embeds them as data URLs, and updates both entry points. `assets/extracted/manifest.json` records the official PDF sources and page counts.

## Data model and recovery

The backup is a versioned JSON object (`version: 1`) containing `view`, `day`, `budget`, `tasks`, `history`, `active`, `essay`, `essays`, `notes`, `logistics`, `checks`, `rubric`, and `lastResult`. Import validates every field, rejects unknown task/checklist/rubric keys, and only accepts numeric IDs and bounded answer values. Active deadlines are absolute timestamps and continue after reload. Mock history also stores `paper` so review and error notes resolve the correct official key/page.

If storage is corrupt, the app resets to a clean state and shows a recovery notice. If storage is unavailable (private mode/restricted preview), it shows a session-only warning. In either case, export a backup before closing.

## Personal-use boundaries

- Unofficial practice questions and scores are not admissions predictions.
- The official sample papers and prompts belong to Ashoka University and are embedded only for this personal study window.
- Do not put private IDs, passwords, hall-ticket numbers or other sensitive data into the app; backups are plain JSON.
- The app does not call an AI service or grade essays. Its rubric is a self-review checklist only.
