// Checks a test before it is published. Returns human-readable problems.
import { blankIdsInTemplate, buildItems, sectionsOf } from "./questions";
import type { ListeningContent, ReadingContent, TestDoc, WritingContent } from "./types";

export function validateTest(t: TestDoc): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!t.title.trim()) errors.push("The test needs a title.");
  if (!(t.durationMinutes > 0)) errors.push("Duration must be more than 0 minutes.");

  if (t.module === "writing") {
    const tasks = (t.content as WritingContent).tasks ?? [];
    if (tasks.length === 0) errors.push("Add at least one writing task.");
    tasks.forEach((task, i) => {
      if (!task.prompt.trim()) errors.push(`Task ${i + 1} has no prompt.`);
    });
    return { errors, warnings };
  }

  const sections = sectionsOf(t.module, t.content);
  const label = t.module === "reading" ? "Passage" : "Part";
  if (sections.length === 0) errors.push(`Add at least one ${label.toLowerCase()}.`);
  const ids = new Set<string>();
  const seen = (id: string, where: string) => {
    if (ids.has(id)) errors.push(`Duplicate id "${id}" in ${where}.`);
    ids.add(id);
  };

  sections.forEach((s, si) => {
    const where = `${label} ${si + 1}`;
    if (t.module === "reading" && !(t.content as ReadingContent).passages[si].paragraphs.some((p) => p.text.trim()))
      errors.push(`${where} has no passage text.`);
    if (t.module === "listening") {
      const part = (t.content as ListeningContent).parts[si];
      if (!part.audioUrl && !part.transcript?.trim()) errors.push(`${where} needs an audio file or a transcript.`);
    }
    if (s.groups.length === 0) warnings.push(`${where} has no questions.`);
    s.groups.forEach((g, gi) => {
      const gw = `${where}, group ${gi + 1}`;
      seen(g.id, gw);
      if (g.type === "mcq") g.questions.forEach((q, qi) => {
        seen(q.id, gw);
        if (!q.text.trim()) errors.push(`${gw}, question ${qi + 1} has no text.`);
        if (q.options.length < 2) errors.push(`${gw}, question ${qi + 1} needs at least 2 options.`);
        if (!q.answer) errors.push(`${gw}, question ${qi + 1} has no correct answer.`);
      });
      if (g.type === "mcq_multi") {
        if ((g.answers?.length ?? 0) !== g.choose) errors.push(`${gw}: pick exactly ${g.choose} correct options.`);
      }
      if (g.type === "tfng" || g.type === "ynng" || g.type === "matching") g.questions.forEach((q, qi) => {
        seen(q.id, gw);
        if (!q.text.trim()) errors.push(`${gw}, question ${qi + 1} has no text.`);
        if (!q.answer) errors.push(`${gw}, question ${qi + 1} has no correct answer.`);
      });
      if (g.type === "matching") {
        if (g.options.length < 2) errors.push(`${gw} needs at least 2 options to match.`);
        if (g.variant === "map" && !g.image) warnings.push(`${gw} is a map/plan task without an image.`);
      }
      if (g.type === "completion") {
        const blankIds = blankIdsInTemplate(g.template);
        if (blankIds.length === 0) errors.push(`${gw} has no blanks. Write blanks as [[1]], [[2]]...`);
        if (new Set(blankIds).size !== blankIds.length) errors.push(`${gw} uses the same blank twice.`);
        blankIds.forEach((id) => {
          const b = g.blanks.find((x) => x.id === id);
          if (!b || b.answers.filter((a) => a.trim()).length === 0) errors.push(`${gw}, blank [[${id}]] has no answer.`);
        });
        if (g.layout === "diagram" && !g.image) warnings.push(`${gw} is a diagram task without an image.`);
      }
    });
  });

  const total = buildItems(t.module, t.content).reduce((s, i) => s + i.marks, 0);
  if (total !== 40) warnings.push(`This test has ${total} questions. Real IELTS papers have 40; bands are scaled to 40.`);
  return { errors, warnings };
}
