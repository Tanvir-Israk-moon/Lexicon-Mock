import { notFound } from "next/navigation";
import { PrintButton } from "@/components/ui/PrintButton";
import { requireUser } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { formatBand, taskBand, wordCount } from "@/lib/questions";
import { attemptDetail } from "@/lib/queries";
import type { WritingContent } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Writing report" };

export default async function PrintWriting({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const a = await attemptDetail(id);
  if (!a || (a.userId !== user.id && user.role !== "admin")) notFound();
  const section = a.sections.find((s) => s.module === "writing");
  if (!section) notFound();
  const tasks = (section.content as WritingContent).tasks;
  const fb = section.feedback;
  const date = (section.submittedAt ?? a.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="min-h-screen bg-slate-200 py-8 print:bg-white print:py-0">
      <div className="no-print mx-auto mb-4 flex max-w-[210mm] items-center justify-between px-2">
        <p className="text-sm text-slate-600">Check the report, then print it or save it as a PDF.</p>
        <PrintButton />
      </div>
      <article className="mx-auto max-w-[210mm] bg-white p-[14mm] text-[13px] leading-relaxed text-slate-800 shadow-lg print:max-w-none print:p-0 print:shadow-none">
        {/* Letterhead */}
        <header className="flex items-center justify-between border-b-4 border-brand pb-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" className="h-14 w-14" />
            <div>
              <p className="font-display text-xl font-bold text-brand">{BRAND.fullName}</p>
              <p className="text-xs font-semibold tracking-wider text-accent uppercase">IELTS Writing Mock Report</p>
            </div>
          </div>
          <div className="text-right text-[11px] text-slate-500">
            <p>{BRAND.websiteLabel}</p>
            {BRAND.phone && <p>{BRAND.phone}</p>}
            {BRAND.email && <p>{BRAND.email}</p>}
            {BRAND.address && <p className="max-w-56">{BRAND.address}</p>}
          </div>
        </header>

        <table className="mt-5 w-full border-collapse text-[12px]">
          <tbody>
            <tr>
              <td className="w-32 border border-slate-300 bg-brand-50 px-3 py-1.5 font-semibold">Candidate</td>
              <td className="border border-slate-300 px-3 py-1.5">{a.userName}</td>
              <td className="w-32 border border-slate-300 bg-brand-50 px-3 py-1.5 font-semibold">Date</td>
              <td className="border border-slate-300 px-3 py-1.5">{date}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 bg-brand-50 px-3 py-1.5 font-semibold">Test</td>
              <td className="border border-slate-300 px-3 py-1.5">{section.testTitle}</td>
              <td className="border border-slate-300 bg-brand-50 px-3 py-1.5 font-semibold">Writing band</td>
              <td className="border border-slate-300 px-3 py-1.5 text-base font-bold text-brand">{section.band === null ? "Not yet marked" : formatBand(section.band)}</td>
            </tr>
          </tbody>
        </table>

        {tasks.map((t, i) => {
          const text = String(section.answers[t.id] ?? "");
          const c = fb?.tasks[t.id];
          return (
            <section key={t.id} className={i > 0 ? "print-break mt-8" : "mt-6"}>
              <h2 className="rounded bg-brand px-3 py-1.5 text-sm font-bold text-white">{t.title}</h2>
              <div className="print-avoid mt-3 rounded border border-slate-200 bg-slate-50 p-3 text-[12px]">
                <p className="mb-1 font-semibold text-slate-500">Question</p>
                <p className="whitespace-pre-line">{t.prompt}</p>
                {t.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.image} alt="" className="mt-2 max-h-56" />
                )}
              </div>
              <div className="mt-3">
                <p className="mb-1 flex justify-between font-semibold text-slate-500">
                  <span>Candidate&apos;s response</span>
                  <span>{wordCount(text)} words (minimum {t.minWords})</span>
                </p>
                <div className="rounded border border-slate-300 p-4 whitespace-pre-line" style={{ fontFamily: "Georgia, serif" }}>{text || "No answer written."}</div>
              </div>
              {c && (
                <div className="print-avoid mt-3">
                  <table className="w-full border-collapse text-[12px]">
                    <thead>
                      <tr className="bg-brand-50">
                        {["Task achievement / response", "Coherence & cohesion", "Lexical resource", "Grammatical range & accuracy", "Task band"].map((h) => (
                          <th key={h} className="border border-slate-300 px-2 py-1.5 text-left font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="text-center text-base font-bold text-brand">
                        <td className="border border-slate-300 py-1.5">{formatBand(c.ta)}</td>
                        <td className="border border-slate-300 py-1.5">{formatBand(c.cc)}</td>
                        <td className="border border-slate-300 py-1.5">{formatBand(c.lr)}</td>
                        <td className="border border-slate-300 py-1.5">{formatBand(c.gra)}</td>
                        <td className="border border-slate-300 bg-brand py-1.5 text-white">{formatBand(taskBand(c))}</td>
                      </tr>
                    </tbody>
                  </table>
                  {c.comment && (
                    <div className="mt-2 rounded border-l-4 border-accent bg-accent-light/50 p-3">
                      <p className="mb-1 font-semibold">Examiner feedback</p>
                      <p className="whitespace-pre-line">{c.comment}</p>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}

        {fb?.overallComment && (
          <section className="print-avoid mt-6 rounded border border-slate-300 p-4">
            <p className="mb-1 font-semibold text-brand">Overall comment</p>
            <p className="whitespace-pre-line">{fb.overallComment}</p>
          </section>
        )}

        <footer className="print-avoid mt-10 grid grid-cols-2 gap-10 text-[11px] text-slate-500">
          <div className="border-t border-slate-400 pt-1">Examiner signature</div>
          <div className="border-t border-slate-400 pt-1">Date</div>
          <p className="col-span-2 text-center">
            This is a practice report from {BRAND.fullName}. Bands are indicative and are not an official IELTS result. · {BRAND.websiteLabel}
          </p>
        </footer>
      </article>
    </div>
  );
}
