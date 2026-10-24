import { getSpeechProvider } from "@/lib/providers";
import { getOrCreateMedia, getStory } from "@/lib/storage";
import type { Story } from "@/lib/story";

export const maxDuration = 60;

/**
 * Which text to narrate:
 *   "story" → whole story, "p<N>" → paragraph N, "v<N>" → vocabulary item N.
 * Only text from the stored story can be spoken.
 */
function textFor(story: Story, part: string): string | undefined {
  if (part === "story") return story.paragraphs.map((p) => p.text).join("\n\n");
  const match = /^([pv])(\d+)$/.exec(part);
  if (!match) return undefined;
  const i = Number(match[2]);
  return match[1] === "p" ? story.paragraphs[i]?.text : story.vocabulary[i]?.term;
}

export async function GET(_req: Request, ctx: RouteContext<"/api/stories/[id]/audio/[part]">) {
  const { id, part } = await ctx.params;
  const stored = await getStory(id);
  const text = stored && textFor(stored.story, part);
  if (!stored || !text) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const { language, level } = stored.request;
  try {
    const { data, mimeType } = await getOrCreateMedia(id, `audio-${part}`, "audio/mpeg", async () => {
      return new Uint8Array((await getSpeechProvider().synthesize(text, { language, level })).data);
    });
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": mimeType, "Cache-Control": "private, max-age=31536000, immutable" },
    });
  } catch (err) {
    console.error("speech generation failed", err);
    return Response.json({ error: "Speech generation failed" }, { status: 502 });
  }
}
