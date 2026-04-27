import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

import type { Program } from "@/lib/programs";
import { cn } from "@/lib/cn";

export function ProgramHero({
  program,
  applyHref,
  applyLabel,
  active,
}: {
  program: Program;
  applyHref?: string;
  applyLabel?: string;
  active?: "overview" | "awardees" | "committee";
}) {
  return (
    <section className="relative overflow-hidden border-b border-ink-100 bg-white">
      <div
        className={cn(
          "absolute inset-0 -z-10 bg-gradient-to-br opacity-90",
          program.gradient,
        )}
        aria-hidden
      />
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.7),transparent_55%)]"
        aria-hidden
      />
      <div className="container-page py-8 sm:py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[12px] font-medium uppercase tracking-[0.18em] text-ink-600 hover:text-ink-900"
        >
          ← All programs
        </Link>
        <div className="mt-3 flex items-center gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-500">
            since {program.since}
          </span>
          {program.since === 2026 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-crimson-700 ring-1 ring-crimson-100">
              <Sparkles size={12} /> New 2026
            </span>
          )}
        </div>
        <h1 className="mt-2 max-w-3xl text-balance text-3xl font-serif font-semibold tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
          {program.name}
        </h1>
        <p className="mt-2 max-w-xl text-pretty text-base leading-relaxed text-ink-700 sm:text-lg">
          {program.tagline}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {applyHref && (
            <a
              href={applyHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-ink-800"
            >
              {applyLabel ?? "Apply now"} <ArrowUpRight size={16} />
            </a>
          )}
          <ProgramTabs program={program} active={active} />
        </div>
      </div>
    </section>
  );
}

function ProgramTabs({
  program,
  active,
}: {
  program: Program;
  active?: "overview" | "awardees" | "committee";
}) {
  const tabs = [
    { id: "overview", label: "Overview", href: `/programs/${program.slug}` },
    { id: "awardees", label: "Awardees", href: `/programs/${program.slug}/awardees` },
    {
      id: "committee",
      label: "Committee",
      href: `/programs/${program.slug}/committee`,
    },
  ] as const;
  return (
    <div className="flex flex-wrap gap-1 rounded-full bg-white/85 p-1 ring-1 ring-ink-100 backdrop-blur">
      {tabs.map((t) => (
        <Link
          key={t.id}
          href={t.href}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium transition-colors",
            active === t.id
              ? "bg-ink-900 text-white"
              : "text-ink-700 hover:bg-ink-100",
          )}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}
