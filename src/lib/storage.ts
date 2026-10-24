import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Story, StoryRequest } from "./story";

/**
 * File-based story store:
 *
 *   $STORIES_DIR/<id>/story.json
 *   $STORIES_DIR/<id>/media/<key>.<ext>   images, audio and word lookups, generated on first use
 */
// The ignore hint stops Turbopack tracing (and bundling) the whole project for these fs calls.
const ROOT = path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.STORIES_DIR ?? "data/stories");
const ID_PATTERN = /^[a-z0-9]+-[a-f0-9]{8}$/;

export interface StoredStory {
  id: string;
  createdAt: string;
  request: StoryRequest;
  story: Story;
}

export type StorySummary = Pick<StoredStory, "id" | "createdAt" | "request"> &
  Pick<Story, "title" | "titleTranslation">;

export const isStoryId = (id: string) => ID_PATTERN.test(id);

function storyDir(id: string): string {
  if (!isStoryId(id)) throw new Error(`Invalid story id: ${id}`);
  return path.join(ROOT, id);
}

/** Write via a temp file so readers never see a half-written file. */
async function writeAtomic(file: string, data: string | Uint8Array) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, file);
}

export async function saveStory(request: StoryRequest, story: Story): Promise<StoredStory> {
  // Time-prefixed so ids sort chronologically.
  const id = `${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`;
  const stored: StoredStory = { id, createdAt: new Date().toISOString(), request, story };
  await writeAtomic(path.join(storyDir(id), "story.json"), JSON.stringify(stored, null, 2));
  return stored;
}

export async function getStory(id: string): Promise<StoredStory | null> {
  if (!isStoryId(id)) return null;
  try {
    return JSON.parse(await readFile(path.join(storyDir(id), "story.json"), "utf8"));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

/** Newest first. */
export async function listStories(): Promise<StorySummary[]> {
  let ids: string[];
  try {
    ids = (await readdir(ROOT)).filter(isStoryId);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
  const stories = await Promise.all(ids.map(getStory));
  return stories
    .filter((s): s is StoredStory => s !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(({ id, createdAt, request, story }) => ({
      id,
      createdAt,
      request,
      title: story.title,
      titleTranslation: story.titleTranslation,
    }));
}

const MEDIA_EXT: Record<string, string> = { "image/png": "png", "audio/mpeg": "mp3", "application/json": "json" };
const inFlight = new Map<string, Promise<{ data: Uint8Array; mimeType: string }>>();

/**
 * Returns cached media for a story, generating and saving it on first request.
 * Concurrent requests for the same key share one generation.
 */
export async function getOrCreateMedia(
  id: string,
  key: string,
  mimeType: keyof typeof MEDIA_EXT,
  generate: () => Promise<Uint8Array>,
): Promise<{ data: Uint8Array; mimeType: string }> {
  const file = path.join(storyDir(id), "media", `${key}.${MEDIA_EXT[mimeType]}`);
  try {
    return { data: await readFile(file), mimeType };
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
  }

  const existing = inFlight.get(file);
  if (existing) return existing;

  const job = (async () => {
    const data = await generate();
    await writeAtomic(file, data);
    return { data, mimeType };
  })().finally(() => inFlight.delete(file));
  inFlight.set(file, job);
  return job;
}

