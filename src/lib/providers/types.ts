import type { Story, StoryRequest, WordLookup } from "../story";

export interface TextProvider {
  name: string;
  generateStory(req: StoryRequest): Promise<Story>;
  /** Explains `word` as used in `sentence`; `paragraph` is background context. */
  lookupWord(word: string, sentence: string, paragraph: string, req: StoryRequest): Promise<WordLookup>;
}

export interface ImageProvider {
  name: string;
  /** Returns the image as raw bytes plus its MIME type. */
  generateImage(prompt: string): Promise<{ data: Buffer; mimeType: string }>;
}

export interface SpeechOptions {
  language: string;
  level: string;
}

export interface SpeechProvider {
  name: string;
  /** Returns encoded audio plus its MIME type. */
  synthesize(text: string, opts: SpeechOptions): Promise<{ data: ArrayBuffer; mimeType: string }>;
}
