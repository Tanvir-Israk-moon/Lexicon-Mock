import type { Module, Test } from "./types";
import reading1 from "@/content/tests/reading-sample-1.json";
import listening1 from "@/content/tests/listening-sample-1.json";
import writing1 from "@/content/tests/writing-sample-1.json";
import speaking1 from "@/content/tests/speaking-sample-1.json";

// To add a test: put a JSON file in src/content/tests and add it to this list.
export const TESTS: Test[] = [
  listening1 as unknown as Test,
  reading1 as unknown as Test,
  writing1 as unknown as Test,
  speaking1 as unknown as Test,
];

export function getTest(id: string) {
  return TESTS.find((t) => t.id === id);
}

export const MODULES: { id: Module; name: string; blurb: string; minutes: string }[] = [
  { id: "listening", name: "Listening", blurb: "Four recordings with questions. You hear each recording once.", minutes: "30 min" },
  { id: "reading", name: "Reading", blurb: "Long passages with multiple choice, True/False/Not Given and gap-fill questions.", minutes: "60 min" },
  { id: "writing", name: "Writing", blurb: "Task 1 report on data and a Task 2 essay, with a live word count.", minutes: "60 min" },
  { id: "speaking", name: "Speaking", blurb: "Three-part interview. Record your answers and play them back.", minutes: "11–14 min" },
];
