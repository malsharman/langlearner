import { getTextProvider } from "@/lib/providers";
import { saveStory } from "@/lib/storage";
import { StoryRequestSchema } from "@/lib/story";

export const maxDuration = 120;

export async function POST(request: Request) {
  const parsed = StoryRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid request", issues: parsed.error.issues }, { status: 400 });
  }

  let story;
  try {
    story = await getTextProvider().generateStory(parsed.data);
  } catch (err) {
    console.error("story generation failed", err);
    return Response.json({ error: err instanceof Error ? err.message : "Story generation failed" }, { status: 502 });
  }

  const { id } = await saveStory(parsed.data, story);
  return Response.json({ id }, { status: 201 });
}
