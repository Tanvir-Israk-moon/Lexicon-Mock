"use client";
import Link from "next/link";
import { useActionState } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { register } from "@/lib/actions/auth";

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">Full name</label>
        <input className="input" id="name" name="name" autoComplete="name" required />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <div>
        <label className="label" htmlFor="phone">Phone (optional)</label>
        <input className="input" id="phone" name="phone" autoComplete="tel" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input className="input" id="password" name="password" type="password" minLength={8} autoComplete="new-password" required />
        <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
      </div>
      <FormMessage state={state} />
      <button className="btn-accent w-full" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
      <p className="text-center text-sm text-slate-500">
        Already registered? <Link href="/login" className="font-semibold text-accent">Log in</Link>
      </p>
    </form>
  );
}
