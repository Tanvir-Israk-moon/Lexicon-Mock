// Content model for every mock test. Tests are stored as JSON in the database,
// so this file is the single source of truth for the CMS, the exam pages and grading.

export type ModuleName = "listening" | "reading" | "writing";
export type Variant = "academic" | "general";
export const MODULES: ModuleName[] = ["listening", "reading", "writing"];

export interface Option {
  key: string;
  text: string;
}

interface GroupBase {
  id: string;
  instructions: string;
}

/** Multiple choice, one answer per question. Answers are option letters (A, B, C...). */
export interface McqGroup extends GroupBase {
  type: "mcq";
  questions: { id: string; text: string; options: string[]; answer?: string }[];
}

/** Multiple choice where the candidate chooses TWO (or more) letters. Worth one mark per correct letter. */
export interface McqMultiGroup extends GroupBase {
  type: "mcq_multi";
  text: string;
  options: string[];
  choose: number;
  answers?: string[];
}

export interface TfngGroup extends GroupBase {
  type: "tfng" | "ynng";
  questions: { id: string; text: string; answer?: string }[];
}

export type MatchingVariant =
  | "headings"
  | "information"
  | "features"
  | "sentence_endings"
  | "map"
  | "classification";

export interface MatchingGroup extends GroupBase {
  type: "matching";
  variant: MatchingVariant;
  optionsTitle?: string;
  options: Option[];
  image?: string;
  allowReuse: boolean;
  questions: { id: string; text: string; answer?: string }[];
}

export type CompletionLayout =
  | "sentences"
  | "summary"
  | "notes"
  | "form"
  | "table"
  | "flowchart"
  | "diagram"
  | "short_answer";

/**
 * Gap-fill of any shape. The template is plain text with blanks written as [[id]].
 * Lines starting with "# " are headings, "- " bullets, and "| a | b |" table rows.
 * Each blank lists accepted answers; "(the) museum" accepts both "museum" and "the museum".
 */
export interface CompletionGroup extends GroupBase {
  type: "completion";
  layout: CompletionLayout;
  heading?: string;
  template: string;
  image?: string;
  wordBank?: Option[];
  blanks: { id: string; answers: string[] }[];
}

export type QuestionGroup = McqGroup | McqMultiGroup | TfngGroup | MatchingGroup | CompletionGroup;

export interface Paragraph {
  label?: string;
  text: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  subtitle?: string;
  paragraphs: Paragraph[];
  groups: QuestionGroup[];
}

export interface ListeningPart {
  id: string;
  title: string;
  context?: string;
  audioUrl?: string;
  /** One line per utterance: "Speaker: words". Read aloud by the browser when there is no audio file. */
  transcript?: string;
  groups: QuestionGroup[];
}

export interface WritingTask {
  id: string;
  title: string;
  prompt: string;
  image?: string;
  table?: { caption?: string; headers: string[]; rows: string[][] };
  minWords: number;
  suggestedMinutes: number;
}

export interface ReadingContent {
  passages: ReadingPassage[];
}
export interface ListeningContent {
  parts: ListeningPart[];
}
export interface WritingContent {
  tasks: WritingTask[];
}
export type TestContent = ReadingContent | ListeningContent | WritingContent;

export interface TestDoc {
  id: string;
  title: string;
  module: ModuleName;
  variant: Variant;
  description: string;
  durationMinutes: number;
  status: "draft" | "published";
  content: TestContent;
}

export type Answers = Record<string, string | string[]>;

export interface CriterionScores {
  ta: number; // Task achievement / response
  cc: number; // Coherence and cohesion
  lr: number; // Lexical resource
  gra: number; // Grammatical range and accuracy
}

export interface WritingFeedback {
  tasks: Record<string, CriterionScores & { comment: string }>;
  overallComment: string;
}

export const MODULE_INFO: Record<ModuleName, { label: string; minutes: number; blurb: string }> = {
  listening: { label: "Listening", minutes: 30, blurb: "4 parts, 40 questions. Audio plays once in exam mode." },
  reading: { label: "Reading", minutes: 60, blurb: "3 passages, 40 questions. Highlight text as you read." },
  writing: { label: "Writing", minutes: 60, blurb: "Task 1 (150 words) and Task 2 (250 words)." },
};
