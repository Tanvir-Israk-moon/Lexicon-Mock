"use client";

import { useEffect, useRef, useState } from "react";

export function formatTime(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

/** Counts down from `seconds` and calls onExpire once when it reaches zero. */
export default function Timer({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [left, setLeft] = useState(seconds);
  const expire = useRef(onExpire);
  expire.current = onExpire;

  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(t);
        expire.current();
      }
    }, 250);
    return () => clearInterval(t);
  }, [seconds]);

  const low = left <= 300;
  return (
    <span className={`rounded-md px-3 py-1 font-mono text-sm font-semibold ${low ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"}`}>
      {formatTime(left)}
    </span>
  );
}
