import { notFound, redirect } from "next/navigation";
import { ResultView } from "@/components/results/ResultView";
import { requireUser } from "@/lib/auth";
import { attemptDetail } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const a = await attemptDetail(id);
  if (!a || (a.userId !== user.id && user.role !== "admin")) notFound();
  if (a.status === "in_progress" && a.userId === user.id && a.sections.every((s) => s.status !== "submitted")) redirect(`/exam/${id}`);
  return <ResultView attempt={a} />;
}
