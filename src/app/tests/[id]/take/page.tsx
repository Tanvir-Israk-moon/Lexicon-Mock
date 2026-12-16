import { notFound } from "next/navigation";
import { getTest, TESTS } from "@/lib/tests";
import TestRunner from "@/components/TestRunner";

export function generateStaticParams() {
  return TESTS.map((t) => ({ id: t.id }));
}

export default async function TakeTest({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const test = getTest(id);
  if (!test) notFound();
  return <TestRunner test={test} />;
}
