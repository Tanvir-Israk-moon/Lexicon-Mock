import { count, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { UserForm } from "@/components/admin/UserForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { db, schema } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Students" };

export default async function Students({ searchParams }: { searchParams: Promise<{ q?: string; role?: string }> }) {
  const { q = "", role = "student" } = await searchParams;
  const users = await db
    .select({ u: schema.users, attempts: count(schema.attempts.id) })
    .from(schema.users)
    .leftJoin(schema.attempts, eq(schema.attempts.userId, schema.users.id))
    .where(role === "all" ? undefined : eq(schema.users.role, role === "admin" ? "admin" : "student"))
    .groupBy(schema.users.id)
    .orderBy(desc(schema.users.createdAt));
  const term = q.toLowerCase();
  const list = term ? users.filter(({ u }) => u.name.toLowerCase().includes(term) || u.email.includes(term) || (u.phone ?? "").includes(term)) : users;
  return (
    <div className="space-y-6">
      <PageHeader title="Students & staff" subtitle={`${list.length} account${list.length !== 1 ? "s" : ""}`} />
      <div className="flex flex-wrap items-center gap-2">
        {[["student", "Students"], ["admin", "Admins"], ["all", "Everyone"]].map(([r, l]) => (
          <Link key={r} href={`/admin/students?role=${r}`} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${role === r ? "bg-brand text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{l}</Link>
        ))}
        <form className="ml-auto"><input type="hidden" name="role" value={role} /><input name="q" defaultValue={q} placeholder="Search name, email, phone…" className="input w-64" /></form>
      </div>
      <div className="card overflow-x-auto">
        <table className="data-table">
          <thead><tr><th>Name</th><th>Contact</th><th>Role</th><th>Tests</th><th>Joined</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map(({ u, attempts }) => (
              <tr key={u.id}>
                <td className="font-medium text-brand">{u.name}</td>
                <td><p>{u.email}</p><p className="text-xs text-slate-500">{u.phone}</p></td>
                <td className="capitalize">{u.role}</td>
                <td>{attempts}</td>
                <td className="text-xs text-slate-500">{u.createdAt.toLocaleDateString("en-GB")}</td>
                <td>{u.active ? <span className="badge bg-accent-light text-accent-dark">active</span> : <span className="badge bg-red-50 text-red-600">disabled</span>}</td>
                <td className="text-right"><Link href={`/admin/students/${u.id}`} className="btn-ghost btn-sm">Manage</Link></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={7} className="text-center text-slate-500">No accounts found.</td></tr>}
          </tbody>
        </table>
      </div>
      <UserForm />
    </div>
  );
}
