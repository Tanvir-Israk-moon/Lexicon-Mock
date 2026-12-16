# Lexicon IELTS Mock Platform

A computer-delivered IELTS mock test platform for Lexicon ELTC: **Listening, Reading and Writing**, with a student portal, an admin portal, and a CMS for building new tests.

## Features

**Students**
- Register and log in, with a dashboard showing best band per module and the latest overall band.
- **Full mock** (all modules), **custom mock** (choose modules), or **single-module** practice tests.
- Optional **practice mode**: audio can be replayed and the timer does not submit automatically.
- Exam screen modelled on computer-delivered IELTS:
  - The timer is checked on the server, survives page refreshes, warns at 10, 5 and 1 minutes, and submits automatically when time runs out.
  - Question navigator with answered and flagged states, previous and next buttons, and a review screen before submitting.
  - Resizable split screen, passage highlighting, font size and high-contrast controls, a hide-timer option, and full screen.
  - Answers save automatically to the server, with a backup in the browser.
  - Listening audio plays once in exam mode, with a volume control. If a part has no audio file, the browser reads the transcript aloud.
  - Writing shows a live word count. Spell-check is turned off, as in the real exam.
- Results show:
  - Band per module and an overall band.
  - An answer-by-answer comparison with the answer key, filtered by all, correct, incorrect or unanswered.
  - Score by question type.
  - Listening transcripts and reading passages.
- A **branded, printable Writing report** (it can also be saved as a PDF), including teacher marks and feedback.

**Admins**
- Overview showing students, tests, attempts and Writing waiting to be marked. A sample mock can be imported in one click.
- **Test builder (CMS)**:
  - Passages, parts and tasks, each built from reusable question groups.
  - Live student preview, a publish check that blocks errors, duplicate, JSON import and export, and audio and image uploads.
- **Mock tests**: combine any published module tests. One test can be reused in many mocks.
- **Results & marking**: every attempt, with search and filters. Writing is marked on the 4 official criteria with feedback. Task 2 counts double, and the overall band updates automatically.
- **Students & staff**: create accounts, edit, reset passwords, disable, delete, and view test history.

### Supported question types
Multiple choice (one answer), multiple choice (choose TWO or THREE), True/False/Not Given, Yes/No/Not Given, matching headings, matching information, matching features, classification, matching sentence endings, map/plan labelling, sentence completion, summary completion, summary completion with a word list, note completion, form completion, table completion, flow-chart completion, diagram labelling, and short-answer questions.

For gap-fill answers, separate accepted alternatives with `/`. Text in brackets is optional: `(the) museum` accepts both "museum" and "the museum". Marking ignores capital letters and extra spaces.

## Tech
Next.js 15 (App Router), React 19, Tailwind CSS 4, MySQL or MariaDB with Drizzle ORM, and JWT sessions in an HTTP-only cookie.

## Running locally
1. Create a MySQL or MariaDB database.
2. Copy `.env.example` to `.env`, then fill in `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
3. Install and start:
   ```bash
   npm install
   npm run dev
   ```
4. Open http://localhost:3000 and log in with the admin email and password.
5. Go to **Admin → Overview → Import sample mock**.

Tables are created and updated automatically when the server starts (from `drizzle/`), and the admin account is created if it does not exist.

## Deploying (e.g. Hostinger Node.js hosting)
- Build command: `npm run build`. Start command: `npm start`.
- Set the variables from `.env.example` in the hosting panel. From the app, connect to MySQL at `127.0.0.1`.
- Set `UPLOAD_DIR` to a folder outside the app folder, so uploaded audio and images survive redeploys.

## Changing the schema
Edit `src/lib/db/schema.ts`, then run `npm run db:generate` and commit the new file in `drizzle/`.

## Branding
- Colours are in `src/app/globals.css` (`--color-brand`, `--color-accent`, `--color-gold`).
- Names and links are in `src/lib/brand.ts`. Contact details come from the `NEXT_PUBLIC_BRAND_*` environment variables.
- The logo is `public/logo.svg`.

## Notes
- Band scores are indicative. Raw scores are scaled to 40 questions before conversion.
- Overall band excludes Speaking.
- All sample content is original Lexicon material.
