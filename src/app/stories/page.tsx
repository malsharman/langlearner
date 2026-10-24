import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listStories } from "@/lib/storage";

export default function StoriesPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="mb-8 text-3xl font-semibold">Your stories</h1>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <StoryList />
      </Suspense>
    </main>
  );
}

async function StoryList() {
  await connection(); // read the disk per request, not at build time
  const stories = await listStories();

  if (stories.length === 0) {
    return (
      <p className="text-zinc-600 dark:text-zinc-400">
        No stories yet.{" "}
        <Link href="/" className="text-indigo-600 hover:underline dark:text-indigo-400">
          Generate your first one.
        </Link>
      </p>
    );
  }

  const date = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
  return (
    <ul className="grid gap-3">
      {stories.map((s) => (
        <li key={s.id}>
          <Link
            href={`/stories/${s.id}`}
            className="block rounded-lg border border-zinc-200 p-4 hover:border-indigo-400 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-lg font-medium">{s.title}</span>
              <span className="text-xs text-zinc-500">{date.format(new Date(s.createdAt))}</span>
            </div>
            <p className="text-sm text-zinc-500">{s.titleTranslation}</p>
            <p className="mt-2 flex flex-wrap gap-2 text-xs">
              <span className="rounded bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {s.request.language}
              </span>
              <span className="rounded bg-zinc-100 px-2 py-0.5 dark:bg-zinc-800">{s.request.level}</span>
              {s.request.topic && <span className="truncate text-zinc-500">{s.request.topic}</span>}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
