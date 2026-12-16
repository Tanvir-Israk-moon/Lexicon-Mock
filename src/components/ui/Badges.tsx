import { formatBand } from "@/lib/questions";
import type { ModuleName } from "@/lib/types";

const MODULE_STYLE: Record<ModuleName, string> = {
  listening: "bg-sky-100 text-sky-800",
  reading: "bg-emerald-100 text-emerald-800",
  writing: "bg-amber-100 text-amber-800",
};

export function ModuleBadge({ module }: { module: ModuleName }) {
  return <span className={`badge capitalize ${MODULE_STYLE[module]}`}>{module}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  const style =
    status === "published" || status === "completed" || status === "submitted"
      ? "bg-accent-light text-accent-dark"
      : status === "in_progress"
        ? "bg-blue-50 text-blue-700"
        : status === "pending"
          ? "bg-amber-50 text-amber-700"
          : "bg-slate-100 text-slate-600";
  return <span className={`badge ${style}`}>{status.replace("_", " ")}</span>;
}

export function BandPill({ band, size = "md" }: { band: number | null | undefined; size?: "md" | "lg" }) {
  const cls = size === "lg" ? "h-16 w-16 text-2xl" : "h-10 w-10 text-sm";
  return (
    <span className={`font-display grid place-items-center rounded-full font-bold ${cls} ${band == null ? "bg-slate-100 text-slate-400" : "bg-brand text-white"}`}>
      {formatBand(band)}
    </span>
  );
}
