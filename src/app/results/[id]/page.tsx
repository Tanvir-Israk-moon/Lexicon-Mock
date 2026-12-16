import ResultDetail from "@/components/ResultDetail";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ResultDetail id={id} />;
}
