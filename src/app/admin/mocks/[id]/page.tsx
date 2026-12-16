import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { MockForm } from "@/components/admin/MockForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { db, schema } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function EditMock({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [mock] = await db.select().from(schema.mocks).where(eq(schema.mocks.id, id));
  if (!mock) notFound();
  const tests = await db.select({ id: schema.tests.id, title: schema.tests.title, module: schema.tests.module, status: schema.tests.status, variant: schema.tests.variant }).from(schema.tests).orderBy(asc(schema.tests.title));
  const rest = { id: mock.id, title: mock.title, description: mock.description, variant: mock.variant, status: mock.status, listeningTestId: mock.listeningTestId, readingTestId: mock.readingTestId, writingTestId: mock.writingTestId };
  return (
    <div>
      <PageHeader title="Edit mock test" />
      <MockForm mock={rest} tests={tests} />
    </div>
  );
}
