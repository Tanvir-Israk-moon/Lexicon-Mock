"use client";
import { useState } from "react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { startAttempt } from "@/lib/actions/attempts";
import { MODULE_INFO, type ModuleName } from "@/lib/types";

/** Lets a student take a mock as a full test, a custom set of modules, or a single module. */
export function StartMock({ mockId, modules }: { mockId: string; modules: ModuleName[] }) {
  const [mode, setMode] = useState<"full" | "custom">("full");
  const [picked, setPicked] = useState<ModuleName[]>(modules);
  const chosen = mode === "full" ? modules : picked;
  const minutes = chosen.reduce((s, m) => s + MODULE_INFO[m].minutes, 0);
  return (
    <form action={startAttempt} className="space-y-4">
      <input type="hidden" name="mockId" value={mockId} />
      <div className="grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1 text-sm">
        {(["full", "custom"] as const).map((m) => (
          <button type="button" key={m} onClick={() => setMode(m)} className={`rounded-full py-1.5 font-semibold ${mode === m ? "bg-white text-brand shadow-sm" : "text-slate-500"}`}>
            {m === "full" ? "Full test" : "Choose modules"}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {modules.map((m) => (
          <label key={m} className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm ${chosen.includes(m) ? "border-accent bg-accent-light/60" : "border-slate-200"}`}>
            <span className="flex items-center gap-2">
              <input
                type="checkbox"
                name="modules"
                value={m}
                className="accent-[var(--color-accent)]"
                checked={chosen.includes(m)}
                disabled={mode === "full"}
                onChange={(e) => setPicked((p) => (e.target.checked ? modules.filter((x) => x === m || p.includes(x)) : p.filter((x) => x !== m)))}
              />
              {mode === "full" && <input type="hidden" name="modules" value={m} />}
              <span className="font-medium">{MODULE_INFO[m].label}</span>
            </span>
            <span className="text-xs text-slate-500">{MODULE_INFO[m].minutes} min</span>
          </label>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" name="practice" className="accent-[var(--color-accent)]" />
        Practice mode (replay audio, no automatic submit)
      </label>
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">{chosen.length} module{chosen.length !== 1 && "s"} · about {minutes} min</span>
        {chosen.length > 0 ? <SubmitButton className="btn-accent" pendingText="Preparing…">Start test</SubmitButton> : <span className="text-xs text-red-600">Choose a module</span>}
      </div>
    </form>
  );
}
