import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { getTextProvider } from "@/lib/providers";
import { sentenceAround } from "@/lib/segment";
import { getOrCreateMedia, getStory } from "@/lib/storage";

export const maxDuration = 30;

/**
 * GET ?p=<paragraph index>&w=<word>&o=<occurrence>: explains the o-th occurrence
 * of a word in that paragraph, as used in its sentence, in the learner's native
 * language. Results are cached per story on disk.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/stories/[id]/lookup">) {
  const { id } = await ctx.params;
  const p = req.nextUrl.searchParams.get("p") ?? "";
  const word = (req.nextUrl.searchParams.get("w") ?? "").trim();
  const o = req.nextUrl.searchParams.get("o") ?? "0";

  const stored = await getStory(id);
  const paragraph = /^\d+$/.test(p) ? stored?.story.paragraphs[Number(p)]?.text : undefined;
  // Only words that actually appear in the paragraph can be looked up.
  const sentence =
    paragraph && word && word.length <= 60 && /^\d+$/.test(o) ? sentenceAround(paragraph, word, Number(o)) : undefined;
  if (!stored || !paragraph || !sentence) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const key = `lookup-p${p}-o${o}-${createHash("sha256").update(word).digest("hex").slice(0, 16)}`;
  try {
    const { data } = await getOrCreateMedia(id, key, "application/json", async () => {
      const lookup = await getTextProvider().lookupWord(word, sentence, paragraph, stored.request);
      return new TextEncoder().encode(JSON.stringify(lookup));
    });
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": "application/json", "Cache-Control": "private, max-age=31536000, immutable" },
    });
  } catch (err) {
    console.error("word lookup failed", err);
    return Response.json({ error: "Lookup failed" }, { status: 502 });
  }
}
