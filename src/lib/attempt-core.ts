import "server-only";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "./db";
import type { SectionRow } from "./db/schema";
import { gradeObjective, roundBand } from "./questions";
import type { Answers } from "./types";

export async function closeSection(section: SectionRow, answers: Answers) {
  const [test] = await db.select({ variant: schema.tests.variant }).from(schema.tests).where(eq(schema.tests.id, section.testId));
  const variant = test?.variant ?? "academic";
  const grade = section.module === "writing" ? null : gradeObjective(section.module, variant, section.content, answers);
  await db
    .update(schema.attemptSections)
    .set({
      answers,
      status: "submitted",
      submittedAt: new Date(),
      correct: grade?.correct ?? null,
      total: grade?.total ?? null,
      band: grade?.band ?? null,
    })
    .where(eq(schema.attemptSections.id, section.id));
  await refreshAttempt(section.attemptId);
}

/** Recomputes the attempt status and overall band (available once Writing is marked). */
export async function refreshAttempt(attemptId: string) {
  const sections = await db.select().from(schema.attemptSections).where(eq(schema.attemptSections.attemptId, attemptId)).orderBy(asc(schema.attemptSections.position));
  const allSubmitted = sections.every((s) => s.status === "submitted");
  const bands = sections.map((s) => s.band);
  const overall = allSubmitted && bands.every((b) => b !== null) ? roundBand(bands.reduce((a, b) => a + (b ?? 0), 0) / bands.length) : null;
  const [attempt] = await db.select().from(schema.attempts).where(eq(schema.attempts.id, attemptId));
  await db
    .update(schema.attempts)
    .set({
      status: allSubmitted ? "completed" : "in_progress",
      completedAt: allSubmitted ? (attempt?.completedAt ?? new Date()) : null,
      overallBand: overall,
    })
    .where(eq(schema.attempts.id, attemptId));
}

