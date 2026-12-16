import { Logo } from "./Logo";

export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand p-12 text-white md:flex md:flex-col md:justify-between">
        <div className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-accent/30 blur-3xl" />
        <Logo light />
        <div className="relative">
          <h2 className="text-3xl font-bold">Your IELTS journey starts here.</h2>
          <p className="mt-3 max-w-sm text-white/75">Timed mock tests, instant Listening and Reading results, and Writing feedback from Lexicon teachers.</p>
        </div>
        <p className="relative text-xs text-white/50">Practice material. Band scores are estimates.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 md:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold text-brand">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
