import { Reader } from "@/components/Reader";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight">LangLearner</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Illustrated, narrated stories in any language, written at your reading level.
        </p>
      </header>
      <Reader />
    </main>
  );
}
