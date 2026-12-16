import Link from "next/link";
import { MODULES } from "@/lib/tests";

export default function Home() {
  return (
    <>
      <section className="bg-brand pb-16 pt-12 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight">Practise IELTS under real exam conditions</h1>
          <p className="mt-4 max-w-xl text-white/80">
            Timed tests for all four skills, automatic marking for Listening and Reading, and an estimated band
            score as soon as you finish.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/tests" className="btn-accent">Start a test</Link>
            <Link href="/results" className="btn border border-white/40 text-white hover:bg-white/10">View my results</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto -mt-8 grid max-w-6xl gap-4 px-4 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((m) => (
          <Link key={m.id} href={`/tests#${m.id}`} className="card p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="text-xs font-semibold uppercase tracking-wide text-accent">{m.minutes}</div>
            <h2 className="mt-1 text-lg font-bold text-brand">{m.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{m.blurb}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
