// Builds the answer-comparison rows shown on result pages.
import { LETTERS, buildItems, scoreItem, sectionsOf } from "./questions";
import type { Answers, ModuleName, QuestionGroup, TestContent } from "./types";

export interface ReviewRow {
  numbers: number[];
  sectionIndex: number;
  typeLabel: string;
  prompt: string;
  given: string;
  correct: string;
  marks: number;
  scored: number;
  status: "correct" | "partial" | "wrong" | "blank";
}

function describe(group: QuestionGroup | undefined, itemKey: string, letter: string): string {
  if (!group || !letter) return letter;
  if (group.type === "mcq") {
    const q = group.questions.find((x) => x.id === itemKey);
    const i = LETTERS.indexOf(letter);
    return q && q.options[i] ? `${letter}. ${q.options[i]}` : letter;
  }
  if (group.type === "mcq_multi") {
    const i = LETTERS.indexOf(letter);
    return group.options[i] ? `${letter}. ${group.options[i]}` : letter;
  }
  if (group.type === "matching") {
    const o = group.options.find((x) => x.key === letter);
    return o?.text ? `${letter}. ${o.text}` : letter;
  }
  if (group.type === "completion" && group.wordBank?.length) {
    const o = group.wordBank.find((x) => x.key === letter);
    return o ? `${letter}. ${o.text}` : letter;
  }
  return letter;
}

export function buildReview(module: ModuleName, content: TestContent, answers: Answers): ReviewRow[] {
  const groups = new Map<string, QuestionGroup>();
  sectionsOf(module, content).forEach((s) => s.groups.forEach((g) => groups.set(g.id, g)));
  return buildItems(module, content).map((it) => {
    const g = groups.get(it.groupId);
    const raw = answers[it.key];
    const scored = scoreItem(it, raw);
    const givenList = raw === undefined ? [] : Array.isArray(raw) ? raw : [raw];
    const given =
      it.kind === "text" ? givenList.join(", ") : givenList.filter(Boolean).map((l) => describe(g, it.key, l)).join("; ");
    const correct =
      it.kind === "text" ? it.correct.join(" / ") : it.correct.map((l) => describe(g, it.key, l)).join(it.kind === "multi" ? "; " : " / ");
    const blank = givenList.filter((x) => x && String(x).trim()).length === 0;
    return {
      numbers: it.numbers,
      sectionIndex: it.sectionIndex,
      typeLabel: it.typeLabel,
      prompt: it.prompt,
      given,
      correct,
      marks: it.marks,
      scored,
      status: blank ? "blank" : scored === it.marks ? "correct" : scored > 0 ? "partial" : "wrong",
    };
  });
}

export function typeBreakdown(rows: ReviewRow[]) {
  const map = new Map<string, { scored: number; marks: number }>();
  for (const r of rows) {
    const m = map.get(r.typeLabel) ?? { scored: 0, marks: 0 };
    m.scored += r.scored;
    m.marks += r.marks;
    map.set(r.typeLabel, m);
  }
  return [...map.entries()].map(([type, v]) => ({ type, ...v })).sort((a, b) => a.scored / a.marks - b.scored / b.marks);
}
