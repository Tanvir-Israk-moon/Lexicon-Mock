import Link from "next/link";
import { MODULES, TESTS } from "@/lib/tests";

export default function TestsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold text-brand">Practice tests</h1>
      {MODULES.map((m) => {
        const tests = TESTS.filter((t) => t.module === m.id);
        return (
          <section key={m.id} id={m.id} className="mt-10 scroll-mt-6">
            <h2 className="text-xl font-semibold">{m.name}</h2>
            {tests.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">No tests yet.</p>
            ) : (
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {tests.map((t) => (
                  <div key={t.id} className="card flex flex-col p-5">
                    <h3 className="font-semibold text-brand">{t.title}</h3>
                    <p className="mt-1 flex-1 text-sm text-slate-600">{t.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-slate-500">{t.durationMinutes} minutes</span>
                      <Link href={`/tests/${t.id}`} className="btn-primary">Open</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
