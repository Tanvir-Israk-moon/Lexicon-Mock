"use client";

import { useEffect, useRef, useState } from "react";
import type { SpeakingTest } from "@/lib/types";
import { formatTime } from "./Timer";
import type { FinishFn } from "./TestRunner";

type Step = { key: string; partIndex: number; prompt: string; prepSeconds: number; speakSeconds: number };
type Phase = "idle" | "asking" | "prep" | "recording";
type Recording = { url: string; seconds: number };

function say(text: string): Promise<void> {
  return new Promise((resolve) => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) return resolve();
    synth.cancel();
    // Some browsers never fire onend, so move on after a generous estimate of the speaking time.
    const fallback = setTimeout(resolve, 2000 + text.split(/\s+/).length * 600);
    const done = () => { clearTimeout(fallback); resolve(); };
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.95;
    u.onend = done;
    u.onerror = done;
    synth.speak(u);
  });
}

export default function SpeakingRunner({ test, onFinish }: { test: SpeakingTest; onFinish: FinishFn }) {
  const steps: Step[] = test.parts.flatMap((p, pi) =>
    p.prompts.map((prompt, qi) => ({ key: `p${pi + 1}q${qi + 1}`, partIndex: pi, prompt, prepSeconds: p.prepSeconds, speakSeconds: p.speakSeconds })),
  );
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [left, setLeft] = useState(0);
  const [recordings, setRecordings] = useState<Record<string, Recording>>({});
  const [error, setError] = useState("");
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const finished = index >= steps.length;
  const step = steps[Math.min(index, steps.length - 1)];
  const part = test.parts[step.partIndex];

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    window.speechSynthesis?.cancel();
  }, []);

  const countdown = (seconds: number, then: () => void) => {
    if (timer.current) clearInterval(timer.current);
    const end = Date.now() + seconds * 1000;
    setLeft(seconds);
    timer.current = setInterval(() => {
      const l = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) { clearInterval(timer.current!); then(); }
    }, 250);
  };

  const startRecording = (s: Step) => {
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(stream.current!);
    const began = Date.now();
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: rec.mimeType });
      setRecordings((r) => ({ ...r, [s.key]: { url: URL.createObjectURL(blob), seconds: Math.round((Date.now() - began) / 1000) } }));
      setPhase("idle");
      setIndex((i) => i + 1);
    };
    recorder.current = rec;
    rec.start();
    setPhase("recording");
    countdown(s.speakSeconds, () => rec.state === "recording" && rec.stop());
  };

  const begin = async () => {
    setError("");
    try {
      if (!stream.current) stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setError("Microphone access was blocked. Allow it in your browser's address bar and try again.");
      return;
    }
    const s = step;
    setPhase("asking");
    await say(s.prompt);
    if (s.prepSeconds > 0) {
      setPhase("prep");
      countdown(s.prepSeconds, () => startRecording(s));
    } else {
      startRecording(s);
    }
  };

  const stopEarly = () => {
    if (timer.current) clearInterval(timer.current);
    if (recorder.current?.state === "recording") recorder.current.stop();
  };

  const save = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    const answers: Record<string, string> = {};
    steps.forEach((s) => { answers[s.key] = recordings[s.key] ? `Recorded ${recordings[s.key].seconds}s` : "Not recorded"; });
    onFinish(answers);
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-2xl font-bold text-brand">Your recordings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Listen back to your answers. Download them to send to your teacher; recordings are not kept after you leave this page.
        </p>
        <div className="mt-6 space-y-4">
          {steps.map((s, i) => (
            <div key={s.key} className="card p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-accent">{test.parts[s.partIndex].title}</div>
              <p className="mt-1 text-sm font-medium">{i + 1}. {s.prompt}</p>
              {recordings[s.key] ? (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <audio controls src={recordings[s.key].url} className="h-9" />
                  <a className="btn-ghost" href={recordings[s.key].url} download={`${test.id}-${s.key}.webm`}>Download</a>
                </div>
              ) : <p className="mt-2 text-sm text-slate-500">Not recorded.</p>}
            </div>
          ))}
        </div>
        <button className="btn-primary mt-8" onClick={save}>Save and finish</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-4 flex items-center justify-between text-sm text-slate-500">
        <span>Question {index + 1} of {steps.length}</span>
        <button className="underline" onClick={() => { if (confirm("End the speaking test now?")) { stopEarly(); setIndex(steps.length); } }}>End test</button>
      </div>
      <div className="card p-8">
        <div className="text-xs font-semibold uppercase tracking-wide text-accent">{part.title}</div>
        <p className="mt-1 text-sm text-slate-500">{part.instructions}</p>
        <p className="mt-6 text-xl font-medium leading-relaxed">{step.prompt}</p>

        <div className="mt-8 flex items-center justify-between">
          <div className="text-sm">
            {phase === "idle" && <span className="text-slate-500">Speaking time: {formatTime(step.speakSeconds)}{step.prepSeconds > 0 && `, after ${step.prepSeconds}s to prepare`}</span>}
            {phase === "asking" && <span className="text-slate-600">The examiner is asking the question…</span>}
            {phase === "prep" && <span className="font-semibold text-amber-700">Prepare: {formatTime(left)} — make notes if you like</span>}
            {phase === "recording" && (
              <span className="flex items-center gap-2 font-semibold text-red-600">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" /> Recording {formatTime(left)}
              </span>
            )}
          </div>
          {phase === "idle" && <button className="btn-accent" onClick={begin}>{index === 0 ? "Start" : "Next question"}</button>}
          {phase === "recording" && <button className="btn-ghost" onClick={stopEarly}>I&apos;ve finished</button>}
          {phase === "prep" && <button className="btn-ghost" onClick={() => { if (timer.current) clearInterval(timer.current); startRecording(step); }}>Start speaking now</button>}
        </div>
        {phase === "prep" && (
          <textarea className="mt-4 h-28 w-full rounded-lg border border-slate-300 p-3 text-sm" placeholder="Notes (not saved)" />
        )}
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </div>
    </div>
  );
}
