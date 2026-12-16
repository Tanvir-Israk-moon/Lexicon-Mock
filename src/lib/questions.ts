// Numbering, labels, grading and answer-stripping for every question type.
// Shared by the exam pages (client), the CMS preview and server-side grading.
import type {
  Answers,
  CompletionGroup,
  ListeningContent,
  ModuleName,
  QuestionGroup,
  ReadingContent,
  TestContent,
  Variant,
  WritingContent,
} from "./types";

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
export const ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv"];

export interface Item {
  key: string; // answer key in the Answers map
  numbers: number[]; // question number(s); mcq_multi covers several
  sectionIndex: number;
  groupId: string;
  kind: "text" | "choice" | "multi";
  prompt: string;
  correct: string[]; // accepted answers (text) or correct letters (choice / multi)
  marks: number;
  typeLabel: string;
}

export function sectionsOf(module: ModuleName, content: TestContent): { title: string; groups: QuestionGroup[] }[] {
  if (module === "reading") return (content as ReadingContent).passages ?? [];
  if (module === "listening") return (content as ListeningContent).parts ?? [];
  return [];
}

export const BLANK_RE = /\[\[([\w-]+)\]\]/g;

export function blankIdsInTemplate(template: string): string[] {
  return [...template.matchAll(BLANK_RE)].map((m) => m[1]);
}

export function blankKey(groupId: string, blankId: string) {
  return `${groupId}.${blankId}`;
}

export function groupTypeLabel(g: QuestionGroup): string {
  switch (g.type) {
    case "mcq":
      return "Multiple choice";
    case "mcq_multi":
      return "Multiple choice (multiple answers)";
    case "tfng":
      return "True / False / Not Given";
    case "ynng":
      return "Yes / No / Not Given";
    case "matching":
      return {
        headings: "Matching headings",
        information: "Matching information",
        features: "Matching features",
        sentence_endings: "Matching sentence endings",
        map: "Map / plan labelling",
        classification: "Classification",
      }[g.variant];
    case "completion":
      if (g.wordBank?.length) return "Summary completion (word list)";
      return {
        sentences: "Sentence completion",
        summary: "Summary completion",
        notes: "Note completion",
        form: "Form completion",
        table: "Table completion",
        flowchart: "Flow-chart completion",
        diagram: "Diagram labelling",
        short_answer: "Short-answer questions",
      }[g.layout];
  }
}

/** The words around one blank, e.g. "…caused by poor ____ rather than by lighting…". */
function blankContext(line: string, id: string) {
  const marker = "\u0000";
  const s = line.replace(`[[${id}]]`, marker).replace(BLANK_RE, "…").replace(/\*\*/g, "").replace(/^[#\-]\s*/, "").replace(/\s*\|\s*/g, " | ").replace(/^\s*\|\s*|\s*\|\s*$/g, "").trim();
  const at = s.indexOf(marker);
  const start = Math.max(0, s.lastIndexOf(" ", Math.max(0, at - 60)));
  const endSpace = s.indexOf(" ", at + 60);
  const end = endSpace === -1 ? s.length : endSpace;
  return `${start > 0 ? "…" : ""}${s.slice(start, end).trim()}${end < s.length ? "…" : ""}`.replace(marker, "____");
}

/** Lists every answerable item in order with its question numbers. */
export function buildItems(module: ModuleName, content: TestContent): Item[] {
  const items: Item[] = [];
  let n = 1;
  sectionsOf(module, content).forEach((section, sectionIndex) => {
    for (const g of section.groups) {
      const typeLabel = groupTypeLabel(g);
      const base = { sectionIndex, groupId: g.id, typeLabel };
      if (g.type === "mcq") {
        for (const q of g.questions)
          items.push({ ...base, key: q.id, numbers: [n++], kind: "choice", prompt: q.text, correct: q.answer ? [q.answer] : [], marks: 1 });
      } else if (g.type === "mcq_multi") {
        const count = Math.max(1, g.choose);
        const numbers = Array.from({ length: count }, () => n++);
        items.push({ ...base, key: g.id, numbers, kind: "multi", prompt: g.text, correct: g.answers ?? [], marks: count });
      } else if (g.type === "tfng" || g.type === "ynng" || g.type === "matching") {
        for (const q of g.questions)
          items.push({ ...base, key: q.id, numbers: [n++], kind: "choice", prompt: q.text, correct: q.answer ? [q.answer] : [], marks: 1 });
      } else if (g.type === "completion") {
        const lines = g.template.split("\n");
        for (const id of blankIdsInTemplate(g.template)) {
          const blank = g.blanks.find((b) => b.id === id);
          const line = lines.find((l) => l.includes(`[[${id}]]`)) ?? "";
          items.push({
            ...base,
            key: blankKey(g.id, id),
            numbers: [n++],
            kind: g.wordBank?.length ? "choice" : "text",
            prompt: blankContext(line, id),
            correct: blank?.answers ?? [],
            marks: 1,
          });
        }
      }
    }
  });
  return items;
}

/** Map from answer key to its first question number, plus the number range of each group. */
export function numbering(items: Item[]) {
  const byKey: Record<string, number[]> = {};
  const groupRange: Record<string, [number, number]> = {};
  for (const it of items) {
    byKey[it.key] = it.numbers;
    const r = groupRange[it.groupId];
    const lo = it.numbers[0];
    const hi = it.numbers[it.numbers.length - 1];
    groupRange[it.groupId] = r ? [Math.min(r[0], lo), Math.max(r[1], hi)] : [lo, hi];
  }
  return { byKey, groupRange };
}

export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[.,;:!?"]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** "(the) city centre" -> ["the city centre", "city centre"]. */
export function expandAnswer(a: string): string[] {
  const m = a.match(/\(([^)]*)\)/);
  if (!m) return [normalize(a)];
  const withPart = a.replace(m[0], m[1]);
  const without = a.replace(m[0], "");
  return [...expandAnswer(withPart), ...expandAnswer(without)];
}

export function scoreItem(item: Item, given: string | string[] | undefined): number {
  if (given === undefined || given === "" || (Array.isArray(given) && given.length === 0)) return 0;
  if (item.kind === "multi") {
    const picked = Array.isArray(given) ? given : [given];
    return Math.min(item.marks, picked.filter((p) => item.correct.includes(p)).length);
  }
  const g = Array.isArray(given) ? given[0] ?? "" : given;
  if (item.kind === "choice") return item.correct.some((c) => c.toUpperCase() === g.toUpperCase()) ? 1 : 0;
  const ng = normalize(g);
  return item.correct.some((c) => expandAnswer(c).includes(ng)) ? 1 : 0;
}

export function isAnswered(given: string | string[] | undefined) {
  return Array.isArray(given) ? given.length > 0 : !!given && given.trim() !== "";
}

// Raw score (out of 40) to band. Each row is [minimum correct, band].
const LISTENING_BANDS: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0],
];
const READING_ACADEMIC_BANDS: [number, number][] = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0],
];
const READING_GENERAL_BANDS: [number, number][] = [
  [40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [3, 2], [1, 1], [0, 0],
];

export function bandFromRaw(module: "listening" | "reading", variant: Variant, correct: number, total: number) {
  if (total <= 0) return 0;
  const outOf40 = Math.round((correct / total) * 40);
  const table = module === "listening" ? LISTENING_BANDS : variant === "general" ? READING_GENERAL_BANDS : READING_ACADEMIC_BANDS;
  return table.find(([min]) => outOf40 >= min)?.[1] ?? 0;
}

export function gradeObjective(module: "listening" | "reading", variant: Variant, content: TestContent, answers: Answers) {
  const items = buildItems(module, content);
  let correct = 0;
  let total = 0;
  for (const it of items) {
    correct += scoreItem(it, answers[it.key]);
    total += it.marks;
  }
  return { correct, total, band: bandFromRaw(module, variant, correct, total) };
}

/** IELTS rounding for an average of band scores: .25 rounds up to .5, .75 rounds up to the next whole band. */
export function roundBand(avg: number) {
  const whole = Math.floor(avg);
  const frac = avg - whole;
  if (frac < 0.25) return whole;
  if (frac < 0.75) return whole + 0.5;
  return whole + 1;
}

export function taskBand(c: { ta: number; cc: number; lr: number; gra: number }) {
  return Math.floor(((c.ta + c.cc + c.lr + c.gra) / 4) * 2) / 2;
}

/** Task 2 counts twice as much as Task 1. */
export function writingBand(taskBands: number[]) {
  if (taskBands.length === 0) return 0;
  if (taskBands.length === 1) return taskBands[0];
  const [t1, t2] = taskBands;
  return roundBand((t1 + 2 * t2) / 3);
}

export function wordCount(text: string) {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/** Removes every correct answer (and listening transcripts) before content is sent to a candidate's browser. */
export function stripAnswers(module: ModuleName, content: TestContent): TestContent {
  const c = structuredClone(content);
  const stripGroup = (g: QuestionGroup) => {
    if (g.type === "mcq" || g.type === "tfng" || g.type === "ynng" || g.type === "matching") g.questions.forEach((q) => delete q.answer);
    if (g.type === "mcq_multi") delete g.answers;
    if (g.type === "completion") (g as CompletionGroup).blanks = g.blanks.map((b) => ({ id: b.id, answers: [] }));
  };
  if (module === "reading") (c as ReadingContent).passages.forEach((p) => p.groups.forEach(stripGroup));
  if (module === "listening")
    (c as ListeningContent).parts.forEach((p) => {
      p.groups.forEach(stripGroup);
      if (p.audioUrl) delete p.transcript; // keep transcript only for the speech fallback when there is no audio file
    });
  return c as ReadingContent | ListeningContent | WritingContent;
}

export function formatBand(b: number | null | undefined) {
  if (b === null || b === undefined) return "–";
  return Number.isInteger(b) ? `${b}.0` : String(b);
}
