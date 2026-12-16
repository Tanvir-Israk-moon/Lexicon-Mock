// Templates for every question type the CMS can add.
import { LETTERS, ROMAN } from "@/lib/questions";
import type { CompletionLayout, ListeningContent, ListeningPart, MatchingVariant, ModuleName, QuestionGroup, ReadingContent, ReadingPassage, WritingContent } from "@/lib/types";

export const uid = () => Math.random().toString(36).slice(2, 10);

export interface Preset {
  id: string;
  label: string;
  modules: ModuleName[];
  make: () => QuestionGroup;
}

const matching = (variant: MatchingVariant, instructions: string, optionsTitle: string, keys: "letters" | "roman", questions: string[], allowReuse = false): QuestionGroup => ({
  id: uid(),
  type: "matching",
  variant,
  instructions,
  optionsTitle,
  allowReuse,
  options: Array.from({ length: Math.max(questions.length + 2, 4) }, (_, i) => ({ key: keys === "roman" ? ROMAN[i] : LETTERS[i], text: variant === "information" ? `Paragraph ${LETTERS[i]}` : "" })),
  questions: questions.map((text) => ({ id: uid(), text, answer: "" })),
});

const completion = (layout: CompletionLayout, instructions: string, template: string, extra: Partial<QuestionGroup> = {}): QuestionGroup => ({
  id: uid(),
  type: "completion",
  layout,
  instructions,
  template,
  blanks: [...template.matchAll(/\[\[([\w-]+)\]\]/g)].map((m) => ({ id: m[1], answers: [""] })),
  ...extra,
} as QuestionGroup);

const BOTH: ModuleName[] = ["reading", "listening"];

export const PRESETS: Preset[] = [
  { id: "mcq", label: "Multiple choice (one answer)", modules: BOTH, make: () => ({ id: uid(), type: "mcq", instructions: "Choose the correct letter, A, B, C or D.", questions: [{ id: uid(), text: "", options: ["", "", "", ""], answer: "" }] }) },
  { id: "mcq_multi", label: "Multiple choice (choose TWO / THREE)", modules: BOTH, make: () => ({ id: uid(), type: "mcq_multi", instructions: "Choose TWO letters, A–E.", text: "", options: ["", "", "", "", ""], choose: 2, answers: [] }) },
  { id: "tfng", label: "True / False / Not Given", modules: ["reading"], make: () => ({ id: uid(), type: "tfng", instructions: "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, NOT GIVEN if there is no information on this.", questions: [{ id: uid(), text: "", answer: "" }] }) },
  { id: "ynng", label: "Yes / No / Not Given", modules: ["reading"], make: () => ({ id: uid(), type: "ynng", instructions: "Do the following statements agree with the claims of the writer? Choose YES if the statement agrees with the claims of the writer, NO if the statement contradicts the claims of the writer, NOT GIVEN if it is impossible to say what the writer thinks about this.", questions: [{ id: uid(), text: "", answer: "" }] }) },
  { id: "headings", label: "Matching headings", modules: ["reading"], make: () => matching("headings", "Choose the correct heading for each paragraph from the list of headings below.", "List of Headings", "roman", ["Paragraph A", "Paragraph B", "Paragraph C"]) },
  { id: "information", label: "Matching information (which paragraph)", modules: ["reading"], make: () => matching("information", "Which paragraph contains the following information? NB You may use any letter more than once.", "Paragraphs", "letters", ["", ""], true) },
  { id: "features", label: "Matching features", modules: BOTH, make: () => matching("features", "Match each statement with the correct person, A–C. NB You may use any letter more than once.", "List of People", "letters", ["", ""], true) },
  { id: "classification", label: "Classification", modules: BOTH, make: () => matching("classification", "Classify the following as A, B or C. NB You may use any letter more than once.", "Categories", "letters", ["", ""], true) },
  { id: "sentence_endings", label: "Matching sentence endings", modules: ["reading"], make: () => matching("sentence_endings", "Complete each sentence with the correct ending, A–E, below.", "Endings", "letters", ["", ""]) },
  { id: "map", label: "Map / plan labelling", modules: BOTH, make: () => ({ ...(matching("map", "Label the map below. Write the correct letter, A–H.", "Map letters", "letters", ["", ""]) as object), options: LETTERS.slice(0, 8).map((k) => ({ key: k, text: "" })), image: "" }) as QuestionGroup },
  { id: "sentences", label: "Sentence completion", modules: BOTH, make: () => completion("sentences", "Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.", "First sentence with a [[1]].\nSecond sentence with a [[2]].") },
  { id: "summary", label: "Summary completion", modules: BOTH, make: () => completion("summary", "Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.", "Write the summary here and put a [[1]] wherever an answer goes, then another [[2]].") },
  { id: "summary_bank", label: "Summary completion (word list)", modules: BOTH, make: () => completion("summary", "Complete the summary using the list of words, A–F, below.", "Write the summary here with blanks like [[1]] and [[2]].", { wordBank: LETTERS.slice(0, 6).map((k) => ({ key: k, text: "" })) } as Partial<QuestionGroup>) },
  { id: "notes", label: "Note completion", modules: BOTH, make: () => completion("notes", "Complete the notes below. Write ONE WORD ONLY for each answer.", "# Heading\n- A note with a [[1]]\n- Another note with a [[2]]") },
  { id: "form", label: "Form completion", modules: ["listening"], make: () => completion("form", "Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.", "Name: [[1]]\nAddress: [[2]] Street\nPhone: [[3]]") },
  { id: "table", label: "Table completion", modules: BOTH, make: () => completion("table", "Complete the table below. Write NO MORE THAN TWO WORDS for each answer.", "| Column 1 | Column 2 | Column 3 |\n| Row text | [[1]] | more text |\n| Row text | other | [[2]] |") },
  { id: "flowchart", label: "Flow-chart completion", modules: BOTH, make: () => completion("flowchart", "Complete the flow-chart below. Write ONE WORD ONLY for each answer.", "First step\nSecond step with a [[1]]\nThird step\nFinal step with a [[2]]") },
  { id: "diagram", label: "Diagram labelling", modules: BOTH, make: () => completion("diagram", "Label the diagram below. Choose ONE WORD ONLY from the passage for each answer.", "- Label one: [[1]]\n- Label two: [[2]]", { image: "" } as Partial<QuestionGroup>) },
  { id: "short_answer", label: "Short-answer questions", modules: BOTH, make: () => completion("short_answer", "Answer the questions below. Choose NO MORE THAN THREE WORDS from the passage for each answer.", "First question? [[1]]\nSecond question? [[2]]") },
];

export function emptyContent(module: ModuleName) {
  if (module === "reading") return { passages: [newPassage(1)] } as ReadingContent;
  if (module === "listening") return { parts: [newPart(1)] } as ListeningContent;
  return {
    tasks: [
      { id: uid(), title: "Writing Task 1", prompt: "", minWords: 150, suggestedMinutes: 20 },
      { id: uid(), title: "Writing Task 2", prompt: "", minWords: 250, suggestedMinutes: 40 },
    ],
  } as WritingContent;
}
export const newPassage = (n: number): ReadingPassage => ({ id: uid(), title: `Passage ${n}`, subtitle: "", paragraphs: [{ label: "A", text: "" }], groups: [] });
export const newPart = (n: number): ListeningPart => ({ id: uid(), title: `Part ${n}`, context: "", audioUrl: "", transcript: "", groups: [] });

