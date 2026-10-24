"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { StoryRequest } from "@/lib/story";
import { StoryForm } from "./StoryForm";

export function Reader() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function generate(request: StoryRequest) {
    setBusy(true);
    setError(undefined);
    try {
      const res = await fetch("/api/story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? res.statusText);
      router.push(`/stories/${body.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <StoryForm busy={busy} onSubmit={generate} />
      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>}
    </div>
  );
}
