"use server";
import bcrypt from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { refreshAttempt } from "../attempt-core";
import { requireAdmin } from "../auth";
import { db, schema } from "../db";
import { newId } from "../ids";
import { taskBand, writingBand } from "../questions";
import { SAMPLE_MOCK, SAMPLE_TESTS } from "../samples";
import type { TestDoc, WritingContent, WritingFeedback } from "../types";
import { validateTest } from "../validate";
import type { FormState } from "./auth";

// ---------- Tests (CMS) ----------

export async function saveTest(doc: TestDoc): Promise<{ ok: boolean; id?: string; errors?: string[]; warnings?: string[] }> {
  await requireAdmin();
  const { errors, warnings } = validateTest(doc);
  if (doc.status === "published" && errors.length) return { ok: false, errors, warnings };
  const values = {
    title: doc.title.trim() || "Untitled test",
    module: doc.module,
    variant: doc.variant,
    description: doc.description ?? "",
    durationMinutes: Math.max(1, Math.round(doc.durationMinutes)),
    content: doc.content,
    status: doc.status,
  };
  let id = doc.id;
  const [existing] = id ? await db.select({ id: schema.tests.id }).from(schema.tests).where(eq(schema.tests.id, id)) : [];
  if (existing) await db.update(schema.tests).set(values).where(eq(schema.tests.id, id));
  else {
    id = newId();
    await db.insert(schema.tests).values({ id, ...values });
  }
  revalidatePath("/admin/tests");
  return { ok: true, id, errors, warnings };
}

export async function duplicateTest(form: FormData) {
  await requireAdmin();
  const [t] = await db.select().from(schema.tests).where(eq(schema.tests.id, String(form.get("id"))));
  if (!t) return;
  const id = newId();
  await db.insert(schema.tests).values({ ...t, id, title: `${t.title} (copy)`, status: "draft", createdAt: new Date(), updatedAt: new Date() });
  redirect(`/admin/tests/${id}`);
}

export async function deleteTest(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const used = await db
    .select({ id: schema.mocks.id })
    .from(schema.mocks)
    .where(or(eq(schema.mocks.listeningTestId, id), eq(schema.mocks.readingTestId, id), eq(schema.mocks.writingTestId, id)));
  if (used.length) redirect(`/admin/tests?error=${encodeURIComponent("This test is used in a mock. Remove it from the mock first.")}`);
  await db.delete(schema.tests).where(eq(schema.tests.id, id));
  redirect("/admin/tests");
}

export async function setTestStatus(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const status = form.get("status") === "published" ? "published" : "draft";
  if (status === "published") {
    const [t] = await db.select().from(schema.tests).where(eq(schema.tests.id, id));
    if (t && validateTest({ ...t, content: t.content } as TestDoc).errors.length)
      redirect(`/admin/tests?error=${encodeURIComponent(`"${t.title}" has problems. Open it and fix them before publishing.`)}`);
  }
  await db.update(schema.tests).set({ status }).where(eq(schema.tests.id, id));
  revalidatePath("/admin/tests");
}

// ---------- Mocks ----------

const mockSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Give the mock a title."),
  description: z.string().default(""),
  variant: z.enum(["academic", "general"]),
  listeningTestId: z.string().optional(),
  readingTestId: z.string().optional(),
  writingTestId: z.string().optional(),
  status: z.enum(["draft", "published"]),
});

export async function saveMock(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = mockSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const values = {
    title: d.title,
    description: d.description,
    variant: d.variant,
    listeningTestId: d.listeningTestId || null,
    readingTestId: d.readingTestId || null,
    writingTestId: d.writingTestId || null,
    status: d.status,
  };
  if (!values.listeningTestId && !values.readingTestId && !values.writingTestId) return { error: "Choose at least one module test." };
  if (d.id) await db.update(schema.mocks).set(values).where(eq(schema.mocks.id, d.id));
  else await db.insert(schema.mocks).values({ id: newId(), ...values });
  redirect("/admin/mocks");
}

export async function deleteMock(form: FormData) {
  await requireAdmin();
  await db.delete(schema.mocks).where(eq(schema.mocks.id, String(form.get("id"))));
  redirect("/admin/mocks");
}

// ---------- Users ----------

const userSchema = z.object({
  name: z.string().trim().min(2, "Enter a name."),
  email: z.email("Enter a valid email.").transform((s) => s.toLowerCase()),
  phone: z.string().trim().max(40).optional(),
  role: z.enum(["student", "admin"]).default("student"),
  password: z.string().optional(),
});

export async function createUser(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = userSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (!d.password || d.password.length < 8) return { error: "Set a password of at least 8 characters." };
  const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, d.email));
  if (exists) return { error: "That email is already registered." };
  await db.insert(schema.users).values({ id: newId(), name: d.name, email: d.email, phone: d.phone || null, role: d.role, passwordHash: await bcrypt.hash(d.password, 10) });
  revalidatePath("/admin/students");
  return { ok: `Account created for ${d.name}.` };
}

export async function updateUser(_: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  const parsed = userSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (id === admin.id && d.role !== "admin") return { error: "You cannot remove your own admin role." };
  const set: Partial<typeof schema.users.$inferInsert> = { name: d.name, email: d.email, phone: d.phone || null, role: d.role };
  if (d.password) {
    if (d.password.length < 8) return { error: "New password must be at least 8 characters." };
    set.passwordHash = await bcrypt.hash(d.password, 10);
  }
  try {
    await db.update(schema.users).set(set).where(eq(schema.users.id, id));
  } catch {
    return { error: "That email is used by another account." };
  }
  revalidatePath(`/admin/students/${id}`);
  return { ok: d.password ? "Saved, and the password was reset." : "Saved." };
}

export async function toggleUserActive(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  if (id === admin.id) return;
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  if (u) await db.update(schema.users).set({ active: !u.active }).where(eq(schema.users.id, id));
  revalidatePath("/admin/students");
  revalidatePath(`/admin/students/${id}`);
}

export async function deleteUser(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  if (id === admin.id) return;
  const attempts = await db.select({ id: schema.attempts.id }).from(schema.attempts).where(eq(schema.attempts.userId, id));
  for (const a of attempts) await db.delete(schema.attemptSections).where(eq(schema.attemptSections.attemptId, a.id));
  await db.delete(schema.attempts).where(eq(schema.attempts.userId, id));
  await db.delete(schema.users).where(eq(schema.users.id, id));
  redirect("/admin/students");
}

// ---------- Writing marking ----------

export async function saveWritingMarks(sectionId: string, feedback: WritingFeedback): Promise<{ ok: boolean; band?: number; error?: string }> {
  const admin = await requireAdmin();
  const [section] = await db.select().from(schema.attemptSections).where(eq(schema.attemptSections.id, sectionId));
  if (!section || section.module !== "writing") return { ok: false, error: "Writing section not found." };
  if (section.status !== "submitted") return { ok: false, error: "The candidate has not submitted this section yet." };
  const tasks = (section.content as WritingContent).tasks;
  const valid = (n: number) => n >= 0 && n <= 9 && Number.isInteger(n * 2);
  const bands: number[] = [];
  for (const t of tasks) {
    const c = feedback.tasks[t.id];
    if (!c || ![c.ta, c.cc, c.lr, c.gra].every(valid)) return { ok: false, error: `Give all four criteria a band (0–9, in halves) for ${t.title}.` };
    bands.push(taskBand(c));
  }
  const band = writingBand(bands);
  await db.update(schema.attemptSections).set({ feedback, band, markedBy: admin.id, markedAt: new Date() }).where(eq(schema.attemptSections.id, sectionId));
  await refreshAttempt(section.attemptId);
  revalidatePath(`/admin/results/${section.attemptId}`);
  return { ok: true, band };
}

// ---------- Sample content ----------

export async function importSamples() {
  await requireAdmin();
  const ids: Record<string, string> = {};
  for (const t of SAMPLE_TESTS) {
    const id = newId();
    ids[t.module] = id;
    await db.insert(schema.tests).values({ id, title: t.title, module: t.module, variant: t.variant, description: t.description, durationMinutes: t.durationMinutes, content: t.content, status: "published" });
  }
  await db.insert(schema.mocks).values({
    id: newId(),
    ...SAMPLE_MOCK,
    listeningTestId: ids.listening,
    readingTestId: ids.reading,
    writingTestId: ids.writing,
    status: "published",
  });
  redirect("/admin/mocks");
}
