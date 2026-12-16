"use client";
import { useActionState } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { createUser, updateUser } from "@/lib/actions/admin";

export function UserForm({ user }: { user?: { id: string; name: string; email: string; phone: string | null; role: string } }) {
  const [state, action, pending] = useActionState(user ? updateUser : createUser, undefined);
  return (
    <form action={action} className="card space-y-4 p-6" key={state?.ok}>
      <h2 className="font-semibold text-brand">{user ? "Edit account" : "Add a student or staff member"}</h2>
      {user && <input type="hidden" name="id" value={user.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Full name</label><input className="input" name="name" defaultValue={user?.name} required /></div>
        <div><label className="label">Email</label><input className="input" name="email" type="email" defaultValue={user?.email} required /></div>
        <div><label className="label">Phone</label><input className="input" name="phone" defaultValue={user?.phone ?? ""} /></div>
        <div>
          <label className="label">Role</label>
          <select className="input" name="role" defaultValue={user?.role ?? "student"}>
            <option value="student">Student</option>
            <option value="admin">Admin / teacher</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label">{user ? "New password (leave empty to keep)" : "Password"}</label>
          <input className="input" name="password" type="text" minLength={8} required={!user} autoComplete="new-password" />
        </div>
      </div>
      <FormMessage state={state} />
      <button className="btn-primary" disabled={pending}>{user ? "Save changes" : "Create account"}</button>
    </form>
  );
}
