import { asc } from "drizzle-orm";
import { MockForm } from "@/components/admin/MockForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { db, schema } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewMock() {
  const tests = await db.select({ id: schema.tests.id, title: schema.tests.title, module: schema.tests.module, status: schema.tests.status, variant: schema.tests.variant }).from(schema.tests).orderBy(asc(schema.tests.title));
  return (
    <div>
      <PageHeader title="New mock test" />
      <MockForm tests={tests} />
    </div>
  );
}
