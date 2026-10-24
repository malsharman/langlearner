"use client";

import { useEffect, useRef, useState } from "react";

export function Illustration({ src, alt }: { src: string; alt: string }) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  const img = useRef<HTMLImageElement>(null);

  // A cached image can finish loading before hydration attaches onLoad.
  useEffect(() => {
    const el = img.current;
    if (el?.complete) setState(el.naturalWidth > 0 ? "loaded" : "error");
  }, []);

  return (
    <figure className="relative my-6 aspect-[3/2] overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
      {state !== "loaded" && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-500">
          {state === "error" ? "Couldn't draw this scene." : "Illustrating…"}
        </div>
      )}
      {/* Served (and generated on first view) by our API, so next/image optimisation doesn't help. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={img}
        src={src}
        alt={alt}
        onLoad={() => setState("loaded")}
        onError={() => setState("error")}
        className={`h-full w-full object-cover ${state === "loaded" ? "" : "invisible"}`}
      />
    </figure>
  );
}

export function SpeakButton({ src, rate, label = "▶ Listen" }: { src: string; rate: number; label?: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "playing" | "error">("idle");

  useEffect(() => {
    return () => audio.current?.pause();
  }, []);

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = rate;
  }, [rate]);

  async function toggle() {
    if (state === "playing") {
      audio.current?.pause();
      setState("idle");
      return;
    }
    if (!audio.current || state === "error") {
      const el = new Audio(src);
      el.onplaying = () => setState("playing");
      el.onended = () => setState("idle");
      el.onerror = () => setState("error");
      audio.current = el;
    }
    setState("loading");
    audio.current.playbackRate = rate;
    try {
      await audio.current.play();
    } catch {
      setState("error");
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={state === "loading"}
      className="rounded-full border border-zinc-300 px-3 py-1 text-xs hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
    >
      {state === "loading" ? "Loading audio…" : state === "playing" ? "❚❚ Pause" : state === "error" ? "Audio failed — retry" : label}
    </button>
  );
}
