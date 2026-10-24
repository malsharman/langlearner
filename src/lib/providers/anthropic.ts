import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { buildLookupPrompt, buildStoryPrompt, LOOKUP_SYSTEM_PROMPT, STORY_SYSTEM_PROMPT } from "../prompts";
import { StorySchema, WordLookupSchema, type StoryRequest } from "../story";
import type { TextProvider } from "./types";

export class AnthropicTextProvider implements TextProvider {
  name = "anthropic";
  private client = new Anthropic();
  private model = process.env.ANTHROPIC_MODEL ?? "claude-opus-5-5";
  // Smallest, fastest tier: lookups are short and latency-sensitive.
  private lookupModel = process.env.ANTHROPIC_LOOKUP_MODEL ?? "claude-haiku-5-5";

  async generateStory(req: StoryRequest) {
    const response = await this.client.beta.messages.parse({
      model: this.model,
      max_tokens: 16000,
      // If a safety classifier declines, re-run on Anthropic's recommended fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "medium",
        format: betaZodOutputFormat(StorySchema),
      },
      system: [{ type: "text", text: STORY_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: buildStoryPrompt(req) }],
    });

    if (response.stop_reason === "refusal") {
      throw new Error("The model declined to write this story. Try a different topic.");
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      throw new Error("The story came back incomplete. Try a shorter length.");
    }
    return response.parsed_output;
  }

  async lookupWord(word: string, sentence: string, paragraph: string, req: StoryRequest) {
    const response = await this.client.beta.messages.parse({
      model: this.lookupModel,
      max_tokens: 4000,
      output_config: { effort: "low", format: betaZodOutputFormat(WordLookupSchema) },
      system: [{ type: "text", text: LOOKUP_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: buildLookupPrompt(word, sentence, paragraph, req) }],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      throw new Error("Couldn't look up this word.");
    }
    return response.parsed_output;
  }
}
