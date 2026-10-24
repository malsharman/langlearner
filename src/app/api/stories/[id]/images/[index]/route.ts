import { getImageProvider } from "@/lib/providers";
import { getOrCreateMedia, getStory } from "@/lib/storage";

export const maxDuration = 120;

/** Serves illustration N of a story, generating it from the stored prompt on first request. */
export async function GET(_req: Request, ctx: RouteContext<"/api/stories/[id]/images/[index]">) {
  const { id, index } = await ctx.params;
  const stored = await getStory(id);
  const illustration = stored?.story.illustrations[Number(index)];
  if (!/^\d+$/.test(index) || !illustration) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const { data, mimeType } = await getOrCreateMedia(id, `image-${index}`, "image/png", async () => {
      return (await getImageProvider().generateImage(illustration.prompt)).data;
    });
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": mimeType, "Cache-Control": "private, max-age=31536000, immutable" },
    });
  } catch (err) {
    console.error("image generation failed", err);
    return Response.json({ error: "Image generation failed" }, { status: 502 });
  }
}
