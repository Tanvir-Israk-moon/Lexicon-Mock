import { emptyContent } from "@/components/admin/presets";
import { TestEditor } from "@/components/admin/TestEditor";
import { MODULES, MODULE_INFO, type ModuleName } from "@/lib/types";

export default async function NewTest({ searchParams }: { searchParams: Promise<{ module?: string }> }) {
  const { module: m } = await searchParams;
  const mod = (MODULES.includes(m as ModuleName) ? m : "reading") as ModuleName;
  return (
    <TestEditor
      initial={{ id: "", title: "", module: mod, variant: "academic", description: "", durationMinutes: MODULE_INFO[mod].minutes, status: "draft", content: emptyContent(mod) }}
    />
  );
}
