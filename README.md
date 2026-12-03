# Ashoka Sprint

A **personal, short-lived** preparation room for one student's Ashoka Aptitude Assessment (AAA) and On-the-Spot Essay (OSE) on **3–6 December 2026**. It is intentionally not a product, not a long-term codebase, and not affiliated with Ashoka University. After the assessment window, archive or delete it.

## Live app (Vercel)

Production URL: **<https://ashoka-entrance.vercel.app>**

Vercel serves the repository as a static site with no build command. `index.html` is the root entry point and must stay byte-identical to `Ashoka-Sprint.html` (a regression test enforces this). `vercel.json` also rewrites `/` to `/Ashoka-Sprint.html`, and the direct file URL `/Ashoka-Sprint.html` works. This avoids Vercel's `404 NOT_FOUND` when no root `index.html` is present and directory listing is disabled.

## Open the app

Open **`Ashoka-Sprint.html`** directly in a current browser. There is no server, build step, account, analytics, or runtime network dependency.

- Works from `file://` or any static host.
- All official resource text is embedded for offline use.
- Progress, essays, notes and checklists stay in this browser's `localStorage`.
- Use **Resources & setup → Export progress** regularly. Import replaces current progress after confirmation.
- On a phone, use the same browser/profile each time; private browsing and some file previews may not persist storage.

## Resource availability (checked 3 Dec 2026)

The app previously depended on links that had to be opened manually. All official resources were re-checked and offline text copies are now embedded under **Resources & setup → Open offline**.

| Resource | Official URL | Status | In app |
| --- | --- | --- | --- |
| Admissions process and rules | <https://www.ashoka.edu.in/undergraduate-programme-holistic-admissions-and-process/> | Reachable | Offline summary + original link |
| AAA Sample Paper 1 | <https://www.ashoka.edu.in/wp-content/uploads/2026/09/Sample-Question-Paper-1-Ashoka-Aptitude-Assessment-AAA-AU-Admissions.pdf> | Reachable, 17 pages | Offline questions + key + original link |
| AAA Sample Paper 2 | <https://www.ashoka.edu.in/wp-content/uploads/2026/09/Sample-Question-Paper-2-Ashoka-Aptitude-Assessment-AAA-AU-Admissions.pdf> | Reachable, 18 pages | Offline questions + key + original link |
| OSE sample prompts | <https://www.ashoka.edu.in/wp-content/uploads/2026/10/On-the-Spot-Essay-Sample-Prompts.pdf> | Reachable | All 10 prompts + original link |
| OSE sample responses | <https://www.ashoka.edu.in/wp-content/uploads/2026/10/On-the-Spot-Essay_-Sample-Prompts-and-Responses.pdf> | Reachable | Both sample essays + original link |
| Personal Google Drive folder | `https://drive.google.com/drive/folders/1WAG6gbgZwwn8uCtc9nhp7BGzSgVxXwGS` | Redirects to Google sign-in; not publicly readable | Kept as a personal link only; the app does not depend on it |

**Limits of the offline copies:** text extraction preserves questions, options and answer keys, but not every diagram or page layout. Questions marked `[FIGURE]` should be read in the original PDF. Paper 2's offline text includes its final answer key, so stop before that section during the rehearsal.

Use **Download resource pack** in the app to save one plain-text file containing the whole shelf, or save the HTML file itself for fully offline use.

## What changed in this revision

- Removed Cloudflare challenge/analytics scripts left over from a saved web page.
- Added a strict allowlist validator for backups and startup state; malformed storage now resets safely with a recovery notice instead of bricking the app.
- Closed HTML/script injection paths through imported `score`, `essay.id`, task keys and related fields.
- Fixed the mock→essay timer: a late or backgrounded aptitude session now receives a fresh 30-minute essay instead of auto-submitting an empty expired draft. Late essays are labelled as split practice.
- Replaced `Array.prototype.findLast` with a fallback for older browsers.
- Fixed progress counting so unknown task keys cannot inflate completion.
- Made **Drill your weakest skill** preselect the weakest diagnostic category; recommendation cards can start that drill directly.
- Replaced the biased `Math.random()` sort with Fisher–Yates shuffling.
- Auto-selects the roadmap day for 3–6 Dec 2026 while still allowing manual tab changes.
- Added the offline resource library, resource-pack download, CSP, `noscript` fallback, and accessibility labels.
- Kept the app single-file and build-free on purpose: for a four-day personal tool, portability matters more than a framework or a build pipeline.

## Tests

No dependencies and no `npm install` required (Node 18+):

```bash
npm test
# or
node --test tests/*.test.js
```

The suite loads the actual HTML in a VM with a small DOM/localStorage stub and covers validation, recovery, timer handoffs, scoring, progress, targeted drills, resource availability, and the `findLast` fallback. CI runs the same command on pushes and pull requests.

## Data model and recovery

The backup is a versioned JSON object (`version: 1`) containing `view`, `day`, `tasks`, `history`, `active`, `essay`, `essays`, `notes`, `logistics`, `checks`, `rubric`, and `lastResult`. Import validates every field, rejects unknown task/checklist/rubric keys, and only accepts numeric IDs and bounded answer values. Active deadlines are absolute timestamps and continue after reload.

If storage is corrupt, the app resets to a clean state and shows a recovery notice. If storage is unavailable (private mode/restricted preview), it shows a session-only warning. In either case, export a backup before closing.

## Personal-use boundaries

- Unofficial practice questions and scores are not admissions predictions.
- The official sample papers and prompts belong to Ashoka University and are embedded only for this personal study window.
- Do not put private IDs, passwords, hall-ticket numbers or other sensitive data into the app; backups are plain JSON.
- The app does not call an AI service or grade essays. Its rubric is a self-review checklist only.