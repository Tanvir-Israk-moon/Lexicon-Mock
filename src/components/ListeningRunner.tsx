"use client";

import { useEffect, useRef, useState } from "react";
import type { ListeningSection, ListeningTest } from "@/lib/types";
import TestBar from "./TestBar";
import QuestionGroups from "./QuestionGroups";
import type { FinishFn } from "./TestRunner";

type PlayState = "ready" | "playing" | "played";

/** Plays a section once: the audio file if there is one, otherwise the browser reads the transcript. */
function SectionPlayer({ section }: { section: ListeningSection }) {
  const [state, setState] = useState<PlayState>("ready");
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => () => { if (typeof window !== "undefined") window.speechSynthesis?.cancel(); }, []);

  const play = () => {
    setState("playing");
    if (section.audioUrl && audio.current) {
      audio.current.play();
      return;
    }
    const synth = window.speechSynthesis;
    if (!synth) { setState("played"); alert("This browser cannot read the script aloud. Please use Chrome or Edge."); return; }
    synth.cancel();
    const voices = synth.getVoices().filter((v) => v.lang.startsWith("en"));
    const lines = section.transcript;
    lines.forEach((line, i) => {
      const [speaker, ...rest] = line.split(":");
      const text = rest.length ? rest.join(":") : line;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-GB";
      u.rate = 0.95;
      // Give each speaker a different voice when the browser has more than one.
      if (voices.length > 1) u.voice = voices[(speaker.length + (speaker.charCodeAt(0) || 0)) % voices.length];
      if (i === lines.length - 1) u.onend = () => setState("played");
      synth.speak(u);
    });
  };

  return (
    <div className="card flex items-center justify-between gap-4 p-4">
      <div>
        <div className="font-semibold text-brand">{section.title}</div>
        <div className="text-xs text-slate-500">
          {state === "ready" && "You will hear the recording once only. Read the questions first, then press Play."}
          {state === "playing" && "Playing… answer the questions as you listen."}
          {state === "played" && "The recording has finished."}
        </div>
      </div>
      {section.audioUrl && <audio ref={audio} src={section.audioUrl} onEnded={() => setState("played")} preload="auto" />}
      <button className="btn-accent" onClick={play} disabled={state !== "ready"}>
        {state === "playing" ? "Playing…" : state === "played" ? "Played" : "▶ Play"}
      </button>
    </div>
  );
}

export default function ListeningRunner({ test, onFinish }: { test: ListeningTest; onFinish: FinishFn }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  let start = 1;
  return (
    <>
      <TestBar title={test.title} seconds={test.durationMinutes * 60}
        onExpire={() => onFinish(answers)} onFinish={() => onFinish(answers)} />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-8">
        {test.sections.map((s, i) => {
          const at = start;
          start += s.groups.reduce((n, g) => n + g.questions.length, 0);
          return (
            <section key={i} className="space-y-6">
              <SectionPlayer section={s} />
              <div className="card p-6">
                <QuestionGroups groups={s.groups} answers={answers} startAt={at}
                  onChange={(id, v) => setAnswers((a) => ({ ...a, [id]: v }))} />
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
