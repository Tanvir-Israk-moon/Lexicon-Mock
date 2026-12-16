import { AttemptTable } from "@/components/results/AttemptRow";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { attemptsWithSections } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "My results" };

export default async function MyResults() {
  const user = await requireUser();
  const attempts = await attemptsWithSections({ userId: user.id });
  return (
    <div>
      <PageHeader title="My results" subtitle="Every test you have taken. Open one to compare your answers with the answer key." />
      <AttemptTable attempts={attempts} base="/dashboard/results" />
    </div>
  );
}
