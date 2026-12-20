"use client";

import { useEffect, useState } from "react";
import { Brush } from "lucide-react";

import { cardBoxStyle, type AspectRatio } from "@/lib/birthday/types";

export function PaintingPlaceholder({ aspectRatio }: { aspectRatio: AspectRatio }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="relative mx-auto w-full overflow-hidden rounded-2xl bg-white ring-1 ring-ink-100"
      style={cardBoxStyle(aspectRatio)}
    >
      <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_25%_35%,theme(colors.crimson.100),transparent_45%),radial-gradient(circle_at_70%_65%,theme(colors.gold.100),transparent_50%),radial-gradient(circle_at_50%_100%,theme(colors.ink.100),transparent_55%)]" />
      <div className="relative flex h-full flex-col items-center justify-center gap-2 p-4 text-center">
        <Brush className="animate-bounce text-ink-500" size={22} aria-hidden />
        <p className="font-serif text-base text-ink-800 sm:text-lg">Painting your card…</p>
        <p className="text-xs text-ink-500">
          This takes about 15–30 seconds · {seconds}s
        </p>
      </div>
    </div>
  );
}
