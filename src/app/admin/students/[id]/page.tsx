import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UserForm } from "@/components/admin/UserForm";
import { AttemptTable } from "@/components/results/AttemptRow";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { deleteUser, toggleUserActive } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { attemptsWithSections } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function StudentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireAdmin();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  if (!u) notFound();
  const attempts = await attemptsWithSections({ userId: id });
  const self = me.id === u.id;
  return (
    <div className="space-y-6">
      <Link href="/admin/students" className="text-sm text-accent">← Students</Link>
      <PageHeader
        title={u.name}
        subtitle={`${u.email} · ${u.role} · ${u.active ? "active" : "disabled"}`}
        actions={
          !self && (
            <>
              <form action={toggleUserActive}><input type="hidden" name="id" value={u.id} /><button className="btn-ghost btn-sm">{u.active ? "Disable login" : "Enable login"}</button></form>
              <form action={deleteUser}><input type="hidden" name="id" value={u.id} /><ConfirmButton message={`Delete ${u.name} and all their results? This cannot be undone.`}>Delete account</ConfirmButton></form>
            </>
          )
        }
      />
      <UserForm user={u} />
      <section>
        <h2 className="mb-3 text-lg font-bold text-brand">Test history</h2>
        <AttemptTable attempts={attempts} base="/admin/results" />
      </section>
    </div>
  );
}
