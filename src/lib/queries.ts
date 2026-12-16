import "server-only";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "./db";
import type { AttemptRow, SectionRow } from "./db/schema";

export type AttemptWithSections = AttemptRow & { sections: SectionRow[]; userName?: string; userEmail?: string };

export async function attemptsWithSections(where: { userId?: string; limit?: number; status?: "in_progress" | "completed" }): Promise<AttemptWithSections[]> {
  const conds = [];
  if (where.userId) conds.push(eq(schema.attempts.userId, where.userId));
  if (where.status) conds.push(eq(schema.attempts.status, where.status));
  const rows = await db
    .select({ a: schema.attempts, name: schema.users.name, email: schema.users.email })
    .from(schema.attempts)
    .innerJoin(schema.users, eq(schema.users.id, schema.attempts.userId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(schema.attempts.createdAt))
    .limit(where.limit ?? 500);
  if (rows.length === 0) return [];
  const sections = await db
    .select()
    .from(schema.attemptSections)
    .where(inArray(schema.attemptSections.attemptId, rows.map((r) => r.a.id)))
    .orderBy(asc(schema.attemptSections.position));
  return rows.map((r) => ({ ...r.a, userName: r.name, userEmail: r.email, sections: sections.filter((s) => s.attemptId === r.a.id) }));
}

export async function attemptDetail(id: string) {
  const [row] = await db
    .select({ a: schema.attempts, name: schema.users.name, email: schema.users.email })
    .from(schema.attempts)
    .innerJoin(schema.users, eq(schema.users.id, schema.attempts.userId))
    .where(eq(schema.attempts.id, id));
  if (!row) return null;
  const sections = await db.select().from(schema.attemptSections).where(eq(schema.attemptSections.attemptId, id)).orderBy(asc(schema.attemptSections.position));
  const testIds = [...new Set(sections.map((s) => s.testId))];
  const tests = testIds.length ? await db.select({ id: schema.tests.id, variant: schema.tests.variant }).from(schema.tests).where(inArray(schema.tests.id, testIds)) : [];
  return { ...row.a, userName: row.name, userEmail: row.email, sections, variants: Object.fromEntries(tests.map((t) => [t.id, t.variant])) as Record<string, "academic" | "general"> };
}

export function pendingMarking(a: AttemptWithSections) {
  return a.sections.some((s) => s.module === "writing" && s.status === "submitted" && s.band === null);
}
