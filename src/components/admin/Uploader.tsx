"use client";
import { useState } from "react";

/** URL field with an upload button. Uploads go to /api/upload and come back as a URL. */
export function MediaField({ label, value, onChange, accept }: { label: string; value?: string; onChange: (url: string) => void; accept: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const upload = async (file: File) => {
    setBusy(true);
    setErr("");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    setBusy(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setErr(data.error ?? "Upload failed.");
    onChange(data.url);
  };
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex gap-2">
        <input className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="Paste a URL or upload a file" />
        <label className="btn-ghost btn-sm shrink-0 cursor-pointer">
          {busy ? "Uploading…" : "Upload"}
          <input type="file" accept={accept} className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </label>
      </div>
      {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      {value && accept.startsWith("image") && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-2 max-h-40 rounded border border-slate-200" />
      )}
      {value && accept.startsWith("audio") && <audio src={value} controls className="mt-2 w-full" />}
    </div>
  );
}
