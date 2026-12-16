"use server";
import { and, eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";
import { requireUser } from "../auth";
import { db, schema } from "../db";
import { newId } from "../ids";
import { closeSection } from "../attempt-core";
import type { Answers, ModuleName } from "../types";
import { MODULES } from "../types";

const GRACE_SECONDS = 30;

export async function startAttempt(form: FormData) {
  const user = await requireUser();
  const mockId = String(form.get("mockId") ?? "") || null;
  const testId = String(form.get("testId") ?? "") || null;
  const practice = form.get("practice") === "on";
  const picked = form.getAll("modules").map(String) as ModuleName[];

  let title = "";
  let mode: "full" | "custom" | "single" = "single";
  let plan: { module: ModuleName; testId: string }[] = [];

  if (mockId) {
    const [mock] = await db.select().from(schema.mocks).where(and(eq(schema.mocks.id, mockId), eq(schema.mocks.status, "published")));
    if (!mock) throw new Error("This mock test is not available.");
    const available = MODULES.map((m) => ({ module: m, testId: mock[`${m}TestId` as const] })).filter((x): x is { module: ModuleName; testId: string } => !!x.testId);
    plan = picked.length ? available.filter((a) => picked.includes(a.module)) : available;
    if (plan.length === 0) throw new Error("Choose at least one module.");
    mode = plan.length === available.length ? "full" : plan.length === 1 ? "single" : "custom";
    title = mock.title;
  } else if (testId) {
    const [t] = await db.select().from(schema.tests).where(and(eq(schema.tests.id, testId), eq(schema.tests.status, "published")));
    if (!t) throw new Error("This test is not available.");
    plan = [{ module: t.module, testId: t.id }];
    title = t.title;
  } else throw new Error("Nothing to start.");

  const tests = await db.select().from(schema.tests).where(inArray(schema.tests.id, plan.map((p) => p.testId)));
  const attemptId = newId();
  await db.insert(schema.attempts).values({ id: attemptId, userId: user.id, mockId, title, mode, practice });
  await db.insert(schema.attemptSections).values(
    plan.map((p, i) => {
      const t = tests.find((x) => x.id === p.testId)!;
      return {
        id: newId(),
        attemptId,
        position: i,
        module: p.module,
        testId: t.id,
        testTitle: t.title,
        content: t.content,
        durationMinutes: t.durationMinutes,
        answers: {},
      };
    }),
  );
  redirect(`/exam/${attemptId}`);
}

async function ownedSection(sectionId: string) {
  const user = await requireUser();
  const [row] = await db
    .select({ section: schema.attemptSections, attempt: schema.attempts })
    .from(schema.attemptSections)
    .innerJoin(schema.attempts, eq(schema.attempts.id, schema.attemptSections.attemptId))
    .where(eq(schema.attemptSections.id, sectionId));
  if (!row || row.attempt.userId !== user.id) throw new Error("Not found");
  return row;
}

export async function startSection(sectionId: string) {
  const { section, attempt } = await ownedSection(sectionId);
  if (section.status === "not_started") {
    await db.update(schema.attemptSections).set({ status: "in_progress", startedAt: new Date() }).where(eq(schema.attemptSections.id, sectionId));
  }
  redirect(`/exam/${attempt.id}`);
}

export async function saveAnswers(sectionId: string, answers: Answers) {
  const { section, attempt } = await ownedSection(sectionId);
  if (section.status !== "in_progress") return { ok: false, reason: "closed" as const };
  if (!attempt.practice && section.startedAt) {
    const deadline = section.startedAt.getTime() + (section.durationMinutes * 60 + GRACE_SECONDS) * 1000;
    if (Date.now() > deadline) return { ok: false, reason: "time" as const };
  }
  await db.update(schema.attemptSections).set({ answers }).where(eq(schema.attemptSections.id, sectionId));
  return { ok: true as const };
}

/** Grades and closes a section, then completes the attempt when every section is done. */
export async function finishSection(sectionId: string, answers?: Answers) {
  const { section, attempt } = await ownedSection(sectionId);
  if (section.status === "submitted") return { next: `/exam/${attempt.id}` };
  let final = section.answers;
  if (answers) {
    const late =
      !attempt.practice &&
      section.startedAt &&
      Date.now() > section.startedAt.getTime() + (section.durationMinutes * 60 + GRACE_SECONDS) * 1000;
    if (!late) final = answers;
  }
  await closeSection(section, final);
  return { next: `/exam/${attempt.id}` };
}

export async function deleteMyAttempt(form: FormData) {
  const user = await requireUser();
  const id = String(form.get("id"));
  const [a] = await db.select().from(schema.attempts).where(eq(schema.attempts.id, id));
  if (!a || (a.userId !== user.id && user.role !== "admin")) return;
  await db.delete(schema.attemptSections).where(eq(schema.attemptSections.attemptId, id));
  await db.delete(schema.attempts).where(eq(schema.attempts.id, id));
  redirect(user.role === "admin" && a.userId !== user.id ? "/admin/results" : "/dashboard/results");
}
