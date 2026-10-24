"use client";

import { useEffect, useRef, useState } from "react";
import type { Segment } from "@/lib/segment";
import type { WordLookup } from "@/lib/story";

// Shared across paragraphs so a word clicked twice is fetched once per page view.
const lookupCache = new Map<string, Promise<WordLookup>>();

function fetchLookup(url: string): Promise<WordLookup> {
  let pending = lookupCache.get(url);
  if (!pending) {
    pending = fetch(url).then(async (res) => {
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? res.statusText);
      return res.json();
    });
    pending.catch(() => lookupCache.delete(url)); // allow retry after a failure
    lookupCache.set(url, pending);
  }
  return pending;
}

/**
 * Renders pre-segmented text (see segmentWords) with every word clickable.
 * Everything here is phrasing content so it can sit inside a <p>.
 */
export function ClickableText({
  segments,
  lookupUrl,
}: {
  segments: Segment[];
  lookupUrl: (word: string, occurrence: number) => string;
}) {
  const [active, setActive] = useState<number | null>(null);
  // Which occurrence of its word each segment is, so the server can find the right sentence.
  const seen = new Map<string, number>();
  const occurrence = segments.map((seg) => {
    const n = seen.get(seg.text) ?? 0;
    if (seg.word) seen.set(seg.text, n + 1);
    return n;
  });

  return (
    <>
      {segments.map((seg, i) =>
        seg.word ? (
          <span key={i} className="relative">
            <button
              type="button"
              onClick={() => setActive(active === i ? null : i)}
              className={`cursor-pointer rounded-sm decoration-indigo-400 decoration-dotted underline-offset-4 hover:underline ${
                active === i ? "bg-indigo-100 dark:bg-indigo-900" : ""
              }`}
            >
              {seg.text}
            </button>
            {active === i && <WordPopover url={lookupUrl(seg.text, occurrence[i])} onClose={() => setActive(null)} />}
          </span>
        ) : (
          seg.text
        ),
      )}
    </>
  );
}

function WordPopover({ url, onClose }: { url: string; onClose: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [result, setResult] = useState<{ lookup?: WordLookup; error?: string }>({});

  useEffect(() => {
    let cancelled = false;
    fetchLookup(url)
      .then((lookup) => !cancelled && setResult({ lookup }))
      .catch((e: Error) => !cancelled && setResult({ error: e.message }));
    return () => {
      cancelled = true;
    };
  }, [url]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const onPointer = (e: PointerEvent) => {
      // Clicks on the word itself are handled by its own button.
      const word = ref.current?.parentElement;
      if (word && !word.contains(e.target as Node)) onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [onClose]);

  const { lookup, error } = result;
  return (
    <span
      ref={ref}
      role="dialog"
      className="absolute block top-full left-0 z-10 mt-1 w-64 rounded-md border border-zinc-200 bg-white p-3 text-left text-sm leading-snug shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
    >
      {error ? (
        <span className="block text-red-600 dark:text-red-400">Couldn&apos;t look this up.</span>
      ) : !lookup ? (
        <span className="block text-zinc-500">Looking up…</span>
      ) : (
        <>
          <span className="block font-semibold">
            {lookup.translation}
            {lookup.partOfSpeech && <span className="ml-2 text-xs font-normal text-zinc-500">{lookup.partOfSpeech}</span>}
          </span>
          {lookup.lemma && lookup.lemma.toLocaleLowerCase() !== lookup.word.toLocaleLowerCase() && (
            <span className="mt-1 block text-zinc-600 dark:text-zinc-400">
              from <span className="italic">{lookup.lemma}</span>
            </span>
          )}
          {lookup.note && <span className="mt-1 block text-xs text-zinc-500">{lookup.note}</span>}
        </>
      )}
    </span>
  );
}
