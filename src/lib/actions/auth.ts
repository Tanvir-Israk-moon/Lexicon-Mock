"use server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";
import { endSession, requireUser, startSession } from "../auth";
import { db, schema } from "../db";
import { newId } from "../ids";

export type FormState = { error?: string; ok?: string } | undefined;

function safeNext(next: FormDataEntryValue | null, fallback: string) {
  const s = typeof next === "string" ? next : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return { error: "Wrong email or password." };
  if (!user.active) return { error: "This account is disabled. Please contact Lexicon." };
  await startSession(user);
  redirect(safeNext(form.get("next"), user.role === "admin" ? "/admin" : "/dashboard"));
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.email("Enter a valid email.").transform((s) => s.toLowerCase()),
  phone: z.string().trim().max(40).optional(),
  password: z.string().min(8, "Use at least 8 characters for the password."),
});

export async function register(_: FormState, form: FormData): Promise<FormState> {
  if (process.env.ALLOW_REGISTRATION === "false") return { error: "Registration is closed. Ask Lexicon for an account." };
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, phone, password } = parsed.data;
  const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (exists) return { error: "An account with this email already exists. Please log in." };
  const user = { id: newId(), name, email, phone: phone || null, passwordHash: await bcrypt.hash(password, 10), role: "student" as const };
  await db.insert(schema.users).values(user);
  await startSession(user);
  redirect("/dashboard");
}

export async function logout() {
  await endSession();
  redirect("/login");
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  if (next.length < 8) return { error: "Use at least 8 characters for the new password." };
  if (!(await bcrypt.compare(current, user.passwordHash))) return { error: "Your current password is wrong." };
  await db.update(schema.users).set({ passwordHash: await bcrypt.hash(next, 10) }).where(eq(schema.users.id, user.id));
  return { ok: "Password changed." };
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = String(form.get("name") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  if (name.length < 2) return { error: "Enter your full name." };
  await db.update(schema.users).set({ name, phone: phone || null }).where(eq(schema.users.id, user.id));
  return { ok: "Profile saved." };
}
