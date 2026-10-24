import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import {
  buildImagePrompt,
  buildLookupPrompt,
  buildSpeechInstructions,
  buildStoryPrompt,
  LOOKUP_SYSTEM_PROMPT,
  STORY_SYSTEM_PROMPT,
} from "../prompts";
import { StorySchema, WordLookupSchema, type StoryRequest } from "../story";
import type { ImageProvider, SpeechOptions, SpeechProvider, TextProvider } from "./types";

let client: OpenAI | undefined;
const openai = () => (client ??= new OpenAI());

export class OpenAITextProvider implements TextProvider {
  name = "openai";
  private model = process.env.OPENAI_TEXT_MODEL ?? "gpt-5.5";
  // Smallest, fastest tier: lookups are short and latency-sensitive.
  private lookupModel = process.env.OPENAI_LOOKUP_MODEL ?? "gpt-5.4-nano";
  private lookupEffort = (process.env.OPENAI_LOOKUP_EFFORT ?? "low") as OpenAI.ReasoningEffort;

  async generateStory(req: StoryRequest) {
    const response = await openai().responses.parse({
      model: this.model,
      instructions: STORY_SYSTEM_PROMPT,
      input: buildStoryPrompt(req),
      text: { format: zodTextFormat(StorySchema, "story") },
    });
    if (!response.output_parsed) {
      throw new Error("The story came back incomplete or was declined.");
    }
    return response.output_parsed;
  }

  async lookupWord(word: string, sentence: string, paragraph: string, req: StoryRequest) {
    const response = await openai().responses.parse({
      model: this.lookupModel,
      reasoning: { effort: this.lookupEffort },
      instructions: LOOKUP_SYSTEM_PROMPT,
      input: buildLookupPrompt(word, sentence, paragraph, req),
      text: { format: zodTextFormat(WordLookupSchema, "word_lookup") },
    });
    if (!response.output_parsed) throw new Error("Couldn't look up this word.");
    return response.output_parsed;
  }
}

export class OpenAIImageProvider implements ImageProvider {
  name = "openai";
  private model = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1";

  async generateImage(prompt: string) {
    const result = await openai().images.generate({
      model: this.model,
      prompt: buildImagePrompt(prompt),
      size: "1536x1024",
      quality: "medium",
      n: 1,
    });
    const b64 = result.data?.[0]?.b64_json;
    if (!b64) throw new Error("Image model returned no image data.");
    return { data: Buffer.from(b64, "base64"), mimeType: "image/png" };
  }
}

export class OpenAISpeechProvider implements SpeechProvider {
  name = "openai";
  private model = process.env.OPENAI_TTS_MODEL ?? "gpt-4o-mini-tts";
  private voice = process.env.OPENAI_TTS_VOICE ?? "coral";

  async synthesize(text: string, opts: SpeechOptions) {
    const speech = await openai().audio.speech.create({
      model: this.model,
      voice: this.voice,
      input: text,
      instructions: buildSpeechInstructions(opts.language, opts.level),
      response_format: "mp3",
    });
    return { data: await speech.arrayBuffer(), mimeType: "audio/mpeg" };
  }
}
