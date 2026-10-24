"use client";

import { Fragment, useState } from "react";
import type { Segment } from "@/lib/segment";
import type { StoredStory } from "@/lib/storage";
import type { Story } from "@/lib/story";
import { ClickableText } from "./ClickableText";
import { Illustration, SpeakButton } from "./media";

const RATES = [0.75, 0.9, 1, 1.15];

export function StoryView({ stored, segments }: { stored: StoredStory; segments: Segment[][] }) {
  const { id, story, request } = stored;
  const [showAllTranslations, setShowAllTranslations] = useState(false);
  const [rate, setRate] = useState(1);
  const audio = (part: string) => `/api/stories/${id}/audio/${part}`;

  return (
    <article className="grid gap-8">
      <header className="grid gap-3">
        <div>
          <p className="text-sm text-zinc-500">
            {request.language} · {request.level}
          </p>
          <h1 className="text-3xl font-semibold">{story.title}</h1>
          <p className="text-zinc-500">{story.titleTranslation}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <SpeakButton src={audio("story")} rate={rate} label="▶ Listen to the whole story" />
          <label className="flex items-center gap-2">
            Speed
            <select className="rounded border border-zinc-300 bg-transparent px-1 dark:border-zinc-700" value={rate} onChange={(e) => setRate(Number(e.target.value))}>
              {RATES.map((r) => (
                <option key={r} value={r}>
                  {r}×
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={showAllTranslations} onChange={(e) => setShowAllTranslations(e.target.checked)} />
            Show all translations
          </label>
        </div>
      </header>

      <section className="grid gap-5">
        {story.paragraphs.map((p, i) => (
          <Fragment key={i}>
            <Paragraph
              paragraph={p}
              segments={segments[i]}
              forceTranslation={showAllTranslations}
              audioSrc={audio(`p${i}`)}
              lookupUrl={(w, o) => `/api/stories/${id}/lookup?p=${i}&o=${o}&w=${encodeURIComponent(w)}`}
              rate={rate}
            />
            {story.illustrations.map(
              (ill, n) =>
                ill.afterParagraph === i && <Illustration key={n} src={`/api/stories/${id}/images/${n}`} alt={ill.prompt} />,
            )}
          </Fragment>
        ))}
      </section>

      {story.vocabulary.length > 0 && (
        <section>
          <h3 className="mb-3 text-xl font-semibold">Vocabulary</h3>
          <dl className="grid gap-2 sm:grid-cols-2">
            {story.vocabulary.map((v, i) => (
              <div key={i} className="rounded-md border border-zinc-200 p-3 dark:border-zinc-800">
                <dt className="flex items-center justify-between gap-2 font-medium">
                  {v.term}
                  <SpeakButton src={audio(`v${i}`)} rate={rate} label="▶" />
                </dt>
                <dd className="text-sm">{v.meaning}</dd>
                {v.note && <dd className="text-xs text-zinc-500">{v.note}</dd>}
              </div>
            ))}
          </dl>
        </section>
      )}

      {story.questions.length > 0 && (
        <section>
          <h3 className="mb-3 text-xl font-semibold">Comprehension</h3>
          <ol className="grid list-decimal gap-3 pl-5">
            {story.questions.map((q, i) => (
              <li key={i}>
                <p>{q.question}</p>
                <details className="text-sm text-zinc-500">
                  <summary className="cursor-pointer">Show answer</summary>
                  {q.answer}
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}

function Paragraph({
  paragraph,
  segments,
  forceTranslation,
  audioSrc,
  lookupUrl,
  rate,
}: {
  paragraph: Story["paragraphs"][number];
  segments: Segment[];
  forceTranslation: boolean;
  audioSrc: string;
  lookupUrl: (word: string, occurrence: number) => string;
  rate: number;
}) {
  const [showTranslation, setShowTranslation] = useState(false);
  const visible = forceTranslation || showTranslation;

  return (
    <div className="grid gap-2">
      <p className="text-lg leading-relaxed">
        <ClickableText segments={segments} lookupUrl={lookupUrl} />
      </p>
      {paragraph.transliteration && <p className="text-sm italic text-zinc-500">{paragraph.transliteration}</p>}
      <div className="flex gap-2">
        <SpeakButton src={audioSrc} rate={rate} />
        {!forceTranslation && (
          <button type="button" onClick={() => setShowTranslation((s) => !s)} className="text-xs text-indigo-600 hover:underline dark:text-indigo-400">
            {showTranslation ? "Hide translation" : "Translate"}
          </button>
        )}
      </div>
      {visible && <p className="border-l-2 border-indigo-300 pl-3 text-sm text-zinc-600 dark:text-zinc-400">{paragraph.translation}</p>}
    </div>
  );
}
