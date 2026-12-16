"use client";
import { useActionState } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { changePassword, updateProfile } from "@/lib/actions/auth";

export function ProfileForms({ name, email, phone }: { name: string; email: string; phone: string }) {
  const [p, profileAction, p1] = useActionState(updateProfile, undefined);
  const [w, pwAction, p2] = useActionState(changePassword, undefined);
  return (
    <div className="space-y-6">
      <form action={profileAction} className="card space-y-4 p-6">
        <h2 className="font-semibold text-brand">Your details</h2>
        <div><label className="label">Email</label><input className="input bg-slate-50" value={email} disabled /></div>
        <div><label className="label" htmlFor="name">Full name</label><input className="input" id="name" name="name" defaultValue={name} required /></div>
        <div><label className="label" htmlFor="phone">Phone</label><input className="input" id="phone" name="phone" defaultValue={phone} /></div>
        <FormMessage state={p} />
        <button className="btn-primary" disabled={p1}>Save</button>
      </form>
      <form action={pwAction} className="card space-y-4 p-6">
        <h2 className="font-semibold text-brand">Change password</h2>
        <div><label className="label" htmlFor="current">Current password</label><input className="input" id="current" name="current" type="password" required /></div>
        <div><label className="label" htmlFor="next">New password</label><input className="input" id="next" name="next" type="password" minLength={8} required /></div>
        <FormMessage state={w} />
        <button className="btn-primary" disabled={p2}>Change password</button>
      </form>
    </div>
  );
}
