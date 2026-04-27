import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

import type { Program } from "@/lib/programs";
import { cn } from "@/lib/cn";

const ACCENT_RING: Record<Program["accent"], string> = {
  crimson: "ring-crimson-200/60 hover:ring-crimson-300",
  gold: "ring-gold-200/70 hover:ring-gold-300",
  ink: "ring-ink-200/60 hover:ring-ink-300",
};

const ACCENT_TEXT: Record<Program["accent"], string> = {
  crimson: "text-crimson-700",
  gold: "text-gold-700",
  ink: "text-ink-800",
};

export function ProgramCard({
  program,
  index,
}: {
  program: Program;
  index: number;
}) {
  const isNew = program.since === 2026;
  return (
    <Link
      href={`/programs/${program.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl bg-white p-6 ring-1 transition-all hover:-translate-y-0.5 hover:shadow-lift",
        ACCENT_RING[program.accent],
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 -top-24 h-48 bg-gradient-to-b opacity-60",
          program.gradient,
        )}
        aria-hidden
      />

      <div className="relative flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-400">
          0{index + 1}
        </span>
        {isNew && (
          <span className="inline-flex items-center gap-1 rounded-full bg-crimson-50 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-crimson-700 ring-1 ring-crimson-100">
            <Sparkles size={12} /> New 2026
          </span>
        )}
      </div>

      <h3 className="relative mt-4 text-xl font-serif font-semibold tracking-tight text-ink-900">
        {program.name}
      </h3>
      <p className="relative mt-1.5 text-sm text-ink-600">{program.tagline}</p>

      <div className="relative mt-5 flex items-baseline gap-3">
        <span className={cn("text-2xl font-semibold", ACCENT_TEXT[program.accent])}>
          {program.award}
        </span>
        <span className="text-xs text-ink-500">since {program.since}</span>
      </div>

      <p className="relative mt-4 text-[13.5px] leading-relaxed text-ink-600">
        {program.blurb}
      </p>

      <span className="relative mt-6 inline-flex items-center gap-1 text-sm font-medium text-ink-900 transition-transform group-hover:translate-x-0.5">
        Learn more <ArrowUpRight size={15} />
      </span>
    </Link>
  );
}
