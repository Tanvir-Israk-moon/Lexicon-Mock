"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import type { Attempt, Test } from "@/lib/types";
import { newId, saveAttempt } from "@/lib/storage";
import { scoreAttempt } from "@/lib/scoring";
import ReadingRunner from "./ReadingRunner";
import ListeningRunner from "./ListeningRunner";
import WritingRunner from "./WritingRunner";
import SpeakingRunner from "./SpeakingRunner";

export type FinishFn = (answers: Record<string, string>) => void;

export default function TestRunner({ test }: { test: Test }) {
  const router = useRouter();
  const startedAt = useRef(new Date().toISOString());
  const done = useRef(false);

  const finish: FinishFn = (answers) => {
    if (done.current) return;
    done.current = true;
    const attempt: Attempt = {
      id: newId(),
      testId: test.id,
      module: test.module,
      startedAt: startedAt.current,
      finishedAt: new Date().toISOString(),
      answers,
      score: test.module === "reading" || test.module === "listening" ? scoreAttempt(test, answers) : undefined,
    };
    saveAttempt(attempt);
    router.push(`/results/${attempt.id}`);
  };

  switch (test.module) {
    case "reading": return <ReadingRunner test={test} onFinish={finish} />;
    case "listening": return <ListeningRunner test={test} onFinish={finish} />;
    case "writing": return <WritingRunner test={test} onFinish={finish} />;
    case "speaking": return <SpeakingRunner test={test} onFinish={finish} />;
  }
}
