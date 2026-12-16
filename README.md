# Lexicon IELTS Mock Platform

Timed IELTS-style practice tests for Listening, Reading, Writing and Speaking, built with Next.js.

## What it does

- **Listening:** each recording plays once, like the real exam. Until a recorded audio file is added, the browser reads the script aloud. Automatic marking and an estimated band.
- **Reading:** passage and questions side by side, a countdown timer, automatic marking and an estimated band.
- **Writing:** Task 1 and Task 2 tabs, live word count, drafts saved automatically, essays downloadable for teacher marking.
- **Speaking:** the examiner's question is read aloud, with preparation and speaking timers. Answers are recorded with the microphone and can be played back and downloaded.
- **Results:** answer-by-answer review with the correct answers, and the listening transcript.

Question types: multiple choice, True/False/Not Given, Yes/No/Not Given, and gap fill (several accepted spellings per gap).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```

## Adding tests

Tests are JSON files in `src/content/tests/`. Copy one of the samples, change the `id`, and add the import to `src/lib/tests.ts`. The structure is described in `src/lib/types.ts`.

- For listening audio, put the file in `public/audio/` and set `"audioUrl": "/audio/your-file.mp3"` on the section.
- Only use content Lexicon wrote or is licensed to use. The four sample tests are original Lexicon material.

## Band scores

Reading and Listening bands come from approximate raw-score tables for a 40-question paper (`src/lib/scoring.ts`). Shorter tests are scaled up to 40 questions, so their bands are rough estimates.

## Current limits and next steps

- Results are stored in the student's browser (`src/lib/storage.ts`). Next step: a database and student and teacher accounts, so teachers can see and mark every student's work.
- Writing and Speaking are not scored automatically; teachers mark them.
- Speaking recordings are not uploaded; students download them.
