import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { TestEditor } from "@/components/admin/TestEditor";
import { db, schema } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditTest({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  const [t] = await db.select().from(schema.tests).where(eq(schema.tests.id, id));
  if (!t) notFound();
  return <TestEditor key={t.id} notice={saved} initial={{ id: t.id, title: t.title, module: t.module, variant: t.variant, description: t.description, durationMinutes: t.durationMinutes, status: t.status, content: t.content }} />;
}
