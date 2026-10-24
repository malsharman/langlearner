import { LENGTHS, LEVELS, type StoryRequest } from "./story";

// Kept constant so providers can cache it.
export const STORY_SYSTEM_PROMPT = `You write graded readers for language learners.

Your stories are original, engaging, and culturally grounded in places where the target language is spoken. The single most important requirement is that the language matches the requested CEFR level: a learner at that level should understand most of the text with only a little help from the vocabulary list. Below C1, prefer high-frequency words, avoid rare idioms, and keep sentence structure within what the level covers. At C1 and above, write naturally.

Alongside the story, provide:
- a faithful paragraph-by-paragraph translation into the learner's native language (meaning-preserving, not word-for-word),
- a romanisation for each paragraph when the target language does not use the Latin script,
- 6-12 vocabulary items that a learner at this level is least likely to know, quoted exactly as they appear in the text,
- 3-5 comprehension questions with short model answers, both in the target language,
- 1-3 illustration prompts in English describing key scenes, consistent in characters and art style across prompts, with no written text in the images.`;

export function buildStoryPrompt(req: StoryRequest): string {
  const length = LENGTHS[req.length];
  return [
    `Target language: ${req.language}`,
    `Learner's native language: ${req.nativeLanguage}`,
    `CEFR level: ${req.level} (${LEVELS[req.level]})`,
    `Length: about ${length.words} words across ${length.paragraphs} paragraphs`,
    req.topic ? `Topic or premise: ${req.topic}` : "Topic: your choice, something everyday and engaging.",
  ].join("\n");
}

export function buildSpeechInstructions(language: string, level: string): string {
  const pace =
    level === "A1" || level === "A2"
      ? "slowly and very clearly, with short pauses between sentences"
      : level === "B1" || level === "B2"
        ? "at a slightly slower than natural pace, clearly"
        : "at a natural pace";
  return `Read this text aloud in ${language} as a native speaker would, ${pace}. Use a warm storytelling tone.`;
}

export function buildImagePrompt(scene: string): string {
  return `Children's-book style illustration, soft colours, no text or lettering anywhere in the image. Scene: ${scene}`;
}

// Kept constant so providers can cache it.
export const LOOKUP_SYSTEM_PROMPT = `You are a bilingual dictionary for language learners reading a story. You are given one word, the sentence it was clicked in, and the surrounding paragraph for background (e.g. to work out who a pronoun refers to). Explain only what that word means in that sentence, not every sense it can have.

- translation: the meaning in this sentence, as a learner would want it glossed (e.g. "of the", not "from the", when that is how it reads here).
- lemma: the dictionary headword. For an inflected form give the base form (sueña → soñar, lo → lo). For a contraction give its parts (del → de + el).
- partOfSpeech: short, with person/tense/gender where relevant.
- note: one short sentence about how the word works in this sentence, or an empty string.

Write translation, partOfSpeech and note entirely in the answer language you are given, never in the story's language (quote words from the story only when needed). Be brief: the learner is mid-sentence.`;

export function buildLookupPrompt(word: string, sentence: string, paragraph: string, req: StoryRequest): string {
  return [
    `Story language: ${req.language}`,
    `Answer language: ${req.nativeLanguage}`,
    `Learner's level: ${req.level}`,
    `Paragraph: ${paragraph}`,
    `Sentence: ${sentence}`,
    `Word: ${word}`,
    `Reply in ${req.nativeLanguage}.`,
  ].join("\n");
}
