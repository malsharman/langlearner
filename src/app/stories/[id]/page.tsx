import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StoryView } from "@/components/StoryView";
import { segmentWords } from "@/lib/segment";
import { getStory } from "@/lib/storage";

export default function StoryPage(props: PageProps<"/stories/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <Link href="/stories" className="mb-6 inline-block text-sm text-indigo-600 hover:underline dark:text-indigo-400">
        ← All stories
      </Link>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <StoryContent params={props.params} />
      </Suspense>
    </main>
  );
}

async function StoryContent({ params }: { params: PageProps<"/stories/[id]">["params"] }) {
  const { id } = await params;
  const stored = await getStory(id);
  if (!stored) notFound();
  const segments = stored.story.paragraphs.map((p) => segmentWords(p.text));
  return <StoryView stored={stored} segments={segments} />;
}
