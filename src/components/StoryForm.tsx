"use client";

import { useState } from "react";
import { LENGTHS, LEVELS, SUGGESTED_LANGUAGES, type Length, type Level, type StoryRequest } from "@/lib/story";

const field = "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900";

export function StoryForm({ busy, onSubmit }: { busy: boolean; onSubmit: (req: StoryRequest) => void }) {
  const [language, setLanguage] = useState("Castilian Spanish (Spain)");
  const [nativeLanguage, setNativeLanguage] = useState("English");
  const [level, setLevel] = useState<Level>("A2");
  const [length, setLength] = useState<Length>("short");
  const [topic, setTopic] = useState("");

  return (
    <form
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ language, nativeLanguage, level, length, topic });
      }}
    >
      <label className="grid gap-1 text-sm">
        Language to learn
        <input className={field} list="languages" value={language} onChange={(e) => setLanguage(e.target.value)} required />
        <datalist id="languages">
          {SUGGESTED_LANGUAGES.map((l) => (
            <option key={l} value={l} />
          ))}
        </datalist>
      </label>

      <label className="grid gap-1 text-sm">
        Translate into
        <input className={field} list="languages" value={nativeLanguage} onChange={(e) => setNativeLanguage(e.target.value)} required />
      </label>

      <label className="grid gap-1 text-sm">
        Reading level
        <select className={field} value={level} onChange={(e) => setLevel(e.target.value as Level)}>
          {Object.entries(LEVELS).map(([key, desc]) => (
            <option key={key} value={key}>
              {key} — {desc.split(":")[0]}
            </option>
          ))}
        </select>
        <span className="text-xs text-zinc-500">{LEVELS[level]}</span>
      </label>

      <label className="grid gap-1 text-sm">
        Length
        <select className={field} value={length} onChange={(e) => setLength(e.target.value as Length)}>
          {Object.entries(LENGTHS).map(([key, { label }]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1 text-sm sm:col-span-2">
        Topic (optional)
        <textarea
          className={field}
          rows={2}
          placeholder="e.g. a lost cat in a Madrid market, ordering food, a sci-fi mystery…"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </label>

      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 disabled:opacity-50 sm:col-span-2"
      >
        {busy ? "Writing your story…" : "Generate story"}
      </button>
    </form>
  );
}
