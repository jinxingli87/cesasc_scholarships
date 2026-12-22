"use client";

import { forwardRef } from "react";
import { Brush } from "lucide-react";

import { cn } from "@/lib/cn";
import { AspectRatioPicker } from "@/components/birthday/AspectRatioPicker";
import { MAX_GREETING_CHARS, charCount, type AspectRatio } from "@/lib/birthday/types";

const SUGGESTED_MAX_CHARS = 120;

export const CardComposer = forwardRef<
  HTMLTextAreaElement,
  {
    greeting: string;
    onGreetingChange: (value: string) => void;
    aspectRatio: AspectRatio;
    onAspectRatioChange: (ratio: AspectRatio) => void;
    onSubmit: () => void;
    busy: boolean;
    blockedReason?: string;
    error?: string | null;
  }
>(function CardComposer(
  {
    greeting,
    onGreetingChange,
    aspectRatio,
    onAspectRatioChange,
    onSubmit,
    busy,
    blockedReason,
    error,
  },
  textareaRef,
) {
  const length = charCount(greeting.trim());
  const tooLong = length > MAX_GREETING_CHARS;
  const canSubmit = length > 0 && !tooLong && !busy && !blockedReason;

  return (
    <form
      className="surface-card p-5 sm:p-7"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSubmit) onSubmit();
      }}
    >
      <label htmlFor="greeting" className="text-sm font-medium text-ink-800">
        Your greeting
      </label>
      <textarea
        id="greeting"
        ref={textareaRef}
        value={greeting}
        onChange={(event) => onGreetingChange(event.target.value)}
        disabled={busy}
        rows={4}
        placeholder="Write your birthday wishes for Ying…"
        aria-describedby="greeting-hint"
        className="mt-2 block w-full resize-y rounded-xl border-0 bg-gold-50/60 px-4 py-3 text-[15px] leading-relaxed text-ink-900 ring-1 ring-ink-100 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-crimson-500 disabled:opacity-60"
      />
      <div id="greeting-hint" className="mt-1.5 flex justify-between gap-4 text-xs">
        <span className="text-ink-500">
          Short greetings look best. English, Chinese, or both. Sign your name if you like.
        </span>
        <span
          className={cn(
            "shrink-0 tabular-nums",
            tooLong
              ? "font-semibold text-crimson-700"
              : length > SUGGESTED_MAX_CHARS
                ? "text-gold-700"
                : "text-ink-400",
          )}
        >
          {length}/{MAX_GREETING_CHARS}
        </span>
      </div>

      <div className="mt-6">
        <AspectRatioPicker value={aspectRatio} onChange={onAspectRatioChange} disabled={busy} />
      </div>

      {(error || blockedReason) && (
        <p role="alert" className="mt-5 rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-800">
          {error ?? blockedReason}
        </p>
      )}

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink-900 px-6 py-3.5 text-sm font-medium text-white shadow-soft transition-colors hover:bg-ink-800 disabled:cursor-not-allowed disabled:bg-ink-300 sm:w-auto"
      >
        <Brush size={16} aria-hidden />
        {busy ? "Painting…" : "Generate my card"}
      </button>
    </form>
  );
});
