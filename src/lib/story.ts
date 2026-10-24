import { z } from "zod";

/** CEFR levels, used both to steer generation and to label the UI. */
export const LEVELS = {
  A1: "Beginner: very common words, present tense, short simple sentences.",
  A2: "Elementary: everyday vocabulary, simple past and future, short connected sentences.",
  B1: "Intermediate: familiar topics, main tenses, some subordinate clauses.",
  B2: "Upper intermediate: varied vocabulary, complex sentences, some idioms.",
  C1: "Advanced: rich vocabulary, nuanced grammar, idiomatic and figurative language.",
  C2: "Mastery: native-level prose with literary style and subtle nuance.",
} as const;

export type Level = keyof typeof LEVELS;

export const LENGTHS = {
  short: { label: "Short (~150 words)", words: 150, paragraphs: 3 },
  medium: { label: "Medium (~350 words)", words: 350, paragraphs: 5 },
  long: { label: "Long (~700 words)", words: 700, paragraphs: 8 },
} as const;

export type Length = keyof typeof LENGTHS;

/** Suggestions only; any language name is accepted. */
export const SUGGESTED_LANGUAGES = [
  "Castilian Spanish (Spain)", "Latin American Spanish", "French", "German", "Italian", "Portuguese", "Japanese",
  "Korean", "Mandarin Chinese", "Russian", "Arabic", "Hindi", "Dutch",
  "Swedish", "Turkish", "Indonesian", "Vietnamese", "Greek", "Polish",
];

export const StoryRequestSchema = z.object({
  language: z.string().trim().min(1).max(60),
  level: z.enum(Object.keys(LEVELS) as [Level, ...Level[]]),
  length: z.enum(Object.keys(LENGTHS) as [Length, ...Length[]]),
  topic: z.string().trim().max(300).default(""),
  nativeLanguage: z.string().trim().min(1).max(60).default("English"),
});

export type StoryRequest = z.infer<typeof StoryRequestSchema>;

/**
 * What the text model must return. Kept free of min/max constraints so it
 * works with every provider's structured-output mode.
 */
export const StorySchema = z.object({
  title: z.string().describe("Title in the target language"),
  titleTranslation: z.string().describe("Title translated into the learner's native language"),
  paragraphs: z.array(
    z.object({
      text: z.string().describe("Paragraph in the target language"),
      translation: z.string().describe("Faithful translation into the learner's native language"),
      transliteration: z
        .string()
        .describe("Romanisation if the target language uses a non-Latin script, otherwise empty string"),
    }),
  ),
  vocabulary: z.array(
    z.object({
      term: z.string().describe("Word or phrase exactly as it appears in the story"),
      meaning: z.string().describe("Meaning in the learner's native language"),
      note: z.string().describe("Short grammar or usage note, or empty string"),
    }),
  ),
  questions: z.array(
    z.object({
      question: z.string().describe("Comprehension question in the target language"),
      answer: z.string().describe("Model answer in the target language"),
    }),
  ),
  illustrations: z.array(
    z.object({
      afterParagraph: z.number().int().describe("0-based index of the paragraph this image follows"),
      prompt: z
        .string()
        .describe("English description of the scene for an image model. No text, letters or signage in the image."),
    }),
  ),
});

export type Story = z.infer<typeof StorySchema>;

/** A single word looked up in the context of the paragraph it appears in. */
export const WordLookupSchema = z.object({
  word: z.string().describe("The word exactly as clicked"),
  lemma: z.string().describe("Dictionary headword in the story language; for a contraction, its parts"),
  partOfSpeech: z.string().describe("Part of speech, in the answer language"),
  translation: z.string().describe("Meaning of the word as used in this sentence, in the answer language"),
  note: z
    .string()
    .describe("One short note on how the word works in this sentence, in the answer language, or empty string"),
});

export type WordLookup = z.infer<typeof WordLookupSchema>;
