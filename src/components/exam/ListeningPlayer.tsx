"use client";
import { useEffect, useRef, useState } from "react";
import type { ListeningPart } from "@/lib/types";

/**
 * Plays a listening part. Exam mode allows one play with no pausing or seeking.
 * Practice mode gives full controls. Without an audio file, the transcript is read by the browser.
 */
export function ListeningPlayer({ part, storageKey, practice, volume }: { part: ListeningPart; storageKey: string; practice: boolean; volume: number }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<"idle" | "playing" | "paused" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const cancelled = useRef(false);

  useEffect(() => {
    setState(localStorage.getItem(storageKey) === "done" && !practice ? "done" : "idle");
    setProgress(0);
    return () => {
      cancelled.current = true;
      if (typeof window !== "undefined") window.speechSynthesis?.cancel();
    };
  }, [storageKey, practice]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const markDone = () => {
    setState("done");
    if (!practice) localStorage.setItem(storageKey, "done");
  };

  const speak = async () => {
    const synth = window.speechSynthesis;
    if (!synth) return alert("This browser cannot play the audio. Please use Chrome or Edge.");
    cancelled.current = false;
    synth.cancel();
    const voices = synth.getVoices().filter((v) => v.lang.startsWith("en"));
    const speakers: string[] = [];
    const lines = (part.transcript ?? "").split("\n").filter((l) => l.trim());
    setState("playing");
    for (let i = 0; i < lines.length; i++) {
      if (cancelled.current) return;
      const m = lines[i].match(/^([^:]{1,24}):\s*(.*)$/);
      const speaker = m ? m[1] : "";
      const text = m ? m[2] : lines[i];
      if (speaker && !speakers.includes(speaker)) speakers.push(speaker);
      await new Promise<void>((resolve) => {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "en-GB";
        u.rate = 0.95;
        u.volume = volume;
        if (voices.length) u.voice = voices[speakers.indexOf(speaker) % voices.length] ?? null;
        const timer = setTimeout(resolve, 3000 + text.split(" ").length * 700);
        u.onend = () => { clearTimeout(timer); resolve(); };
        u.onerror = () => { clearTimeout(timer); resolve(); };
        synth.speak(u);
      });
      setProgress((i + 1) / lines.length);
    }
    markDone();
  };

  const play = () => {
    if (part.audioUrl) {
      audioRef.current?.play();
      setState("playing");
    } else speak();
  };

  return (
    <div className="exam-surface flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex-1">
        <p className="font-semibold">{part.title}</p>
        {part.context && <p className="exam-muted text-[0.9em] text-slate-500">{part.context}</p>}
      </div>
      {part.audioUrl ? (
        practice ? (
          <audio ref={audioRef} src={part.audioUrl} controls className="h-10 w-full max-w-md" onEnded={markDone} />
        ) : (
          <>
            <audio ref={audioRef} src={part.audioUrl} preload="auto" onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1))} onEnded={markDone} />
            <AudioStatus state={state} progress={progress} onPlay={play} />
          </>
        )
      ) : (
        <div className="flex items-center gap-2">
          <AudioStatus state={state} progress={progress} onPlay={play} />
          {practice && state !== "idle" && (
            <button className="btn-ghost btn-sm" onClick={() => { cancelled.current = true; window.speechSynthesis.cancel(); setState("idle"); setProgress(0); }}>
              Stop
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function AudioStatus({ state, progress, onPlay }: { state: string; progress: number; onPlay: () => void }) {
  if (state === "idle")
    return (
      <button className="btn-accent" onClick={onPlay}>
        ▶ Play audio
      </button>
    );
  return (
    <div className="flex min-w-48 items-center gap-3">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-accent transition-all" style={{ width: `${Math.round((state === "done" ? 1 : progress) * 100)}%` }} />
      </div>
      <span className="exam-muted text-xs text-slate-500">{state === "done" ? "Audio finished" : "Playing…"}</span>
    </div>
  );
}
