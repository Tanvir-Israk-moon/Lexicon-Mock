import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { getCurrentUser } from "@/lib/auth";
import { BRAND } from "@/lib/brand";

const FEATURES = [
  { t: "Real computer-delivered format", d: "Split-screen reading, timed audio, question navigator, flag for review, highlighting and font controls." },
  { t: "Full, custom or single-module", d: "Take a complete mock, choose any combination of modules, or practise one module at a time." },
  { t: "Instant results", d: "Listening and Reading are marked immediately, with band scores and every answer compared with the key." },
  { t: "Teacher-marked Writing", d: "Lexicon teachers mark Writing on the four official criteria, with feedback you can print." },
];

export default async function Home() {
  const user = await getCurrentUser();
  const portal = user ? (user.role === "admin" ? "/admin" : "/dashboard") : null;
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="flex items-center gap-3 text-sm font-medium">
            <a href={BRAND.website} className="hidden text-slate-600 hover:text-brand sm:inline">Main website</a>
            {portal ? (
              <Link href={portal} className="btn-primary">Go to my portal</Link>
            ) : (
              <>
                <Link href="/login" className="btn-ghost">Log in</Link>
                <Link href="/register" className="btn-accent">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <section className="relative overflow-hidden bg-brand text-white">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-2">
          <div>
            <span className="badge bg-white/10 text-white">IELTS Academic & General Training</span>
            <h1 className="mt-4 text-4xl leading-tight font-bold md:text-5xl">
              Practise IELTS the way you will take it, <span className="text-gold">on screen.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-white/80">
              {BRAND.fullName} mock tests for Listening, Reading and Writing, with instant band scores and teacher feedback.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={portal ?? "/register"} className="btn-gold px-7 py-3 text-base">Start a mock test</Link>
              <Link href="/login" className="btn border border-white/30 px-7 py-3 text-base text-white hover:bg-white/10">Student login</Link>
            </div>
          </div>
          <div className="card exam-preview hidden rotate-1 p-0 text-slate-800 md:block">
            <div className="flex items-center justify-between rounded-t-2xl bg-brand-dark px-4 py-2 text-xs text-white">
              <span>Reading · Passage 1</span>
              <span className="font-mono">52:14</span>
            </div>
            <div className="grid grid-cols-2 gap-4 p-5 text-xs leading-relaxed">
              <p>For almost all of human history, a clear night revealed <mark className="hl">thousands of stars</mark> and the pale band of the Milky Way…</p>
              <div className="space-y-2">
                <p className="font-semibold">Questions 5–9</p>
                {["TRUE", "FALSE", "NOT GIVEN"].map((o, i) => (
                  <label key={o} className="flex items-center gap-2"><input type="radio" readOnly checked={i === 0} /> {o}</label>
                ))}
              </div>
            </div>
            <div className="flex gap-1 border-t border-slate-100 px-4 py-3">
              {Array.from({ length: 13 }, (_, i) => (
                <span key={i} className={`grid h-6 w-6 place-items-center rounded text-[10px] ${i < 6 ? "bg-brand text-white" : "bg-slate-100"}`}>{i + 1}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-bold text-brand">Everything you need to be exam-ready</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.t} className="card p-6">
              <div className="mb-3 h-1.5 w-10 rounded-full bg-accent" />
              <h3 className="font-semibold text-brand">{f.t}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-3">
          {[
            ["Listening", "30 minutes", "4 parts · 40 questions"],
            ["Reading", "60 minutes", "3 passages · 40 questions"],
            ["Writing", "60 minutes", "Task 1 and Task 2"],
          ].map(([m, t, d]) => (
            <div key={m} className="rounded-2xl bg-brand-50 p-6">
              <p className="text-sm font-semibold text-accent">{t}</p>
              <h3 className="mt-1 text-xl font-bold text-brand">{m}</h3>
              <p className="mt-2 text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <div className="flex-1" />
      <SiteFooter />
    </div>
  );
}
