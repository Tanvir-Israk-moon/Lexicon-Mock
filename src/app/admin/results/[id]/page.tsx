import { notFound } from "next/navigation";
import { ResultView } from "@/components/results/ResultView";
import { attemptDetail } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminResult({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await attemptDetail(id);
  if (!a) notFound();
  return <ResultView attempt={a} admin />;
}
