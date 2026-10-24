import "server-only";
import { AnthropicTextProvider } from "./anthropic";
import { OpenAIImageProvider, OpenAISpeechProvider, OpenAITextProvider } from "./openai";
import type { ImageProvider, SpeechProvider, TextProvider } from "./types";

/**
 * Provider registries. To add a provider (Gemini, ElevenLabs, a local model…),
 * implement the interface in ./types.ts and register a factory here; then select
 * it with the matching *_PROVIDER env var.
 */
const textProviders: Record<string, () => TextProvider> = {
  anthropic: () => new AnthropicTextProvider(),
  openai: () => new OpenAITextProvider(),
};

const imageProviders: Record<string, () => ImageProvider> = {
  openai: () => new OpenAIImageProvider(),
};

const speechProviders: Record<string, () => SpeechProvider> = {
  openai: () => new OpenAISpeechProvider(),
};

function pick<T>(kind: string, registry: Record<string, () => T>, envVar: string, fallback: string): T {
  const name = process.env[envVar] ?? fallback;
  const factory = registry[name];
  if (!factory) {
    throw new Error(`Unknown ${kind} provider "${name}" (set ${envVar} to one of: ${Object.keys(registry).join(", ")})`);
  }
  return factory();
}

export const getTextProvider = () => pick("text", textProviders, "TEXT_PROVIDER", "openai");
export const getImageProvider = () => pick("image", imageProviders, "IMAGE_PROVIDER", "openai");
export const getSpeechProvider = () => pick("speech", speechProviders, "SPEECH_PROVIDER", "openai");
