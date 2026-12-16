export type Module = "listening" | "reading" | "writing" | "speaking";

export type Question =
  | {
      id: string;
      type: "mcq";
      prompt: string;
      options: string[];
      /** The letter of the correct option, e.g. "B". */
      answer: string;
    }
  | {
      id: string;
      type: "tfng";
      prompt: string;
      answer: "TRUE" | "FALSE" | "NOT GIVEN";
    }
  | {
      id: string;
      type: "ynng";
      prompt: string;
      answer: "YES" | "NO" | "NOT GIVEN";
    }
  | {
      id: string;
      type: "gap";
      /** Use ___ to show where the gap is. */
      prompt: string;
      /** Every accepted spelling. Matching ignores case and extra spaces. */
      answer: string[];
    };

export type QuestionGroup = {
  instructions: string;
  questions: Question[];
};

export type ReadingSection = {
  title: string;
  passage: string[];
  groups: QuestionGroup[];
};

export type ListeningSection = {
  title: string;
  /** Path to an audio file in /public, e.g. "/audio/test-1-part-1.mp3". */
  audioUrl?: string;
  /** Read aloud by the browser when there is no audio file. Also shown in the review. */
  transcript: string[];
  groups: QuestionGroup[];
};

export type WritingTask = {
  id: string;
  title: string;
  prompt: string[];
  /** Optional table shown with the prompt (Task 1 data). */
  table?: { caption: string; headers: string[]; rows: string[][] };
  minWords: number;
  suggestedMinutes: number;
};

export type SpeakingPart = {
  title: string;
  instructions: string;
  prompts: string[];
  prepSeconds: number;
  speakSeconds: number;
};

type TestBase = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
};

export type ReadingTest = TestBase & { module: "reading"; sections: ReadingSection[] };
export type ListeningTest = TestBase & { module: "listening"; sections: ListeningSection[] };
export type WritingTest = TestBase & { module: "writing"; tasks: WritingTask[] };
export type SpeakingTest = TestBase & { module: "speaking"; parts: SpeakingPart[] };

export type Test = ReadingTest | ListeningTest | WritingTest | SpeakingTest;

export type Attempt = {
  id: string;
  testId: string;
  module: Module;
  startedAt: string;
  finishedAt: string;
  /** Question id -> answer (reading/listening) or task id -> essay (writing). */
  answers: Record<string, string>;
  score?: { correct: number; total: number; band: number };
};
