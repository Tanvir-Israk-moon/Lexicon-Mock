import type { ListeningTest, Question, ReadingTest } from "./types";

export function normalize(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export function isCorrect(q: Question, given: string | undefined): boolean {
  if (!given) return false;
  if (q.type === "gap") return q.answer.some((a) => normalize(a) === normalize(given));
  return normalize(q.answer) === normalize(given);
}

export function correctAnswerText(q: Question): string {
  return q.type === "gap" ? q.answer.join(" / ") : q.answer;
}

export function allQuestions(test: ReadingTest | ListeningTest): Question[] {
  return test.sections.flatMap((s) => s.groups.flatMap((g) => g.questions));
}

// Approximate raw-score-to-band tables for a 40-question paper.
// Each row is [minimum correct out of 40, band].
const READING_ACADEMIC: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6],
  [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0],
];

const LISTENING: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6],
  [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0],
];

/**
 * Estimates a band. Tests shorter than 40 questions are scaled up to 40 first,
 * so a short sample test gives only a rough estimate.
 */
export function estimateBand(module: "reading" | "listening", correct: number, total: number): number {
  if (total === 0) return 0;
  const outOf40 = Math.round((correct / total) * 40);
  const table = module === "reading" ? READING_ACADEMIC : LISTENING;
  return table.find(([min]) => outOf40 >= min)?.[1] ?? 0;
}

export function scoreAttempt(test: ReadingTest | ListeningTest, answers: Record<string, string>) {
  const qs = allQuestions(test);
  const correct = qs.filter((q) => isCorrect(q, answers[q.id])).length;
  return { correct, total: qs.length, band: estimateBand(test.module, correct, qs.length) };
}

export function wordCount(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
