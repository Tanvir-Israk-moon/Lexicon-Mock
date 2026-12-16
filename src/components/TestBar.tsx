"use client";

import Timer from "./Timer";

export default function TestBar({
  title, seconds, onExpire, onFinish, finishLabel = "Finish test", extra,
}: {
  title: string;
  seconds: number;
  onExpire: () => void;
  onFinish: () => void;
  finishLabel?: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2">
        <div className="truncate text-sm font-semibold text-brand">{title}</div>
        <div className="flex items-center gap-3">
          {extra}
          <Timer seconds={seconds} onExpire={onExpire} />
          <button
            className="btn-primary"
            onClick={() => { if (confirm("Finish the test and see your results?")) onFinish(); }}
          >
            {finishLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
