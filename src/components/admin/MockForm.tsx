"use client";
import { useActionState } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { saveMock } from "@/lib/actions/admin";
import { MODULES, MODULE_INFO, type ModuleName } from "@/lib/types";

type TestOption = { id: string; title: string; module: ModuleName; status: string; variant: string };

export function MockForm({ mock, tests }: { mock?: Record<string, string | null>; tests: TestOption[] }) {
  const [state, action, pending] = useActionState(saveMock, undefined);
  return (
    <form action={action} className="card max-w-3xl space-y-5 p-6">
      {mock?.id && <input type="hidden" name="id" value={mock.id} />}
      <div><label className="label">Title</label><input className="input" name="title" defaultValue={mock?.title ?? ""} placeholder="e.g. Lexicon Academic Mock Test 2" required /></div>
      <div><label className="label">Description</label><textarea className="input" name="description" defaultValue={mock?.description ?? ""} rows={2} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Variant</label>
          <select className="input" name="variant" defaultValue={mock?.variant ?? "academic"}>
            <option value="academic">Academic</option>
            <option value="general">General Training</option>
          </select>
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input" name="status" defaultValue={mock?.status ?? "draft"}>
            <option value="draft">Draft (hidden from students)</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>
      <fieldset className="space-y-3 rounded-xl bg-slate-50 p-4">
        <legend className="px-1 text-sm font-semibold text-brand">Module tests</legend>
        <p className="text-xs text-slate-500">Choose a test for each module. Leave one empty to skip that module. The same test can be reused in several mocks.</p>
        {MODULES.map((m) => (
          <div key={m}>
            <label className="label">{MODULE_INFO[m].label}</label>
            <select className="input" name={`${m}TestId`} defaultValue={mock?.[`${m}TestId`] ?? ""}>
              <option value="">No {m} module</option>
              {tests.filter((t) => t.module === m).map((t) => (
                <option key={t.id} value={t.id}>{t.title} ({t.variant}{t.status === "draft" ? ", draft" : ""})</option>
              ))}
            </select>
          </div>
        ))}
      </fieldset>
      <FormMessage state={state} />
      <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save mock"}</button>
    </form>
  );
}
