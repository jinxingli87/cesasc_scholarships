import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, Calendar, CheckCircle2 } from "lucide-react";

import { PROGRAMS, getProgram, type ProgramKey } from "@/lib/programs";
import { PROGRAM_CONTENT } from "@/lib/program-content";
import { ProgramHero } from "@/components/ProgramHero";

export function generateStaticParams() {
  return PROGRAMS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const program = getProgram(params.slug);
  if (!program) return {};
  return {
    title: program.name,
    description: program.tagline,
  };
}

export default function ProgramOverviewPage({
  params,
}: {
  params: { slug: string };
}) {
  const program = getProgram(params.slug);
  if (!program) notFound();
  const content = PROGRAM_CONTENT[program.key as ProgramKey];

  return (
    <>
      <ProgramHero
        program={program}
        applyHref={content.apply?.href}
        applyLabel={content.apply?.label}
        active="overview"
      />
      <div className="container-page grid gap-10 py-16 lg:grid-cols-[1.6fr,1fr] lg:py-24">
        <article className="prose-card max-w-none">
          <h2>Program Overview</h2>
          {content.highlight && (
            <div className="mb-6 mt-2 flex flex-col gap-1.5 rounded-2xl bg-crimson-50/60 p-5 ring-1 ring-crimson-100">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-crimson-700">
                {content.highlight.title}
              </div>
              <div className="text-[14.5px] leading-relaxed text-ink-700">
                {content.highlight.body}
              </div>
            </div>
          )}
          {content.overview.map((p, i) => (
            <p key={i}>{p}</p>
          ))}

          {content.overviewZh && (
            <div className="mt-10 rounded-2xl border border-ink-100 bg-ink-50/60 p-6">
              <h2 className="mb-3 text-xl font-serif font-semibold text-ink-900">
                中文簡介
              </h2>
              {content.overviewZh.map((p, i) => (
                <p key={i} className="text-ink-700 leading-relaxed mb-3 last:mb-0">
                  {p}
                </p>
              ))}
            </div>
          )}

          {content.faqs && content.faqs.length > 0 && (
            <section className="mt-12">
              <h2>Frequently Asked Questions</h2>
              <div className="mt-2 divide-y divide-ink-100 rounded-2xl border border-ink-100 bg-white">
                {content.faqs.map((f, i) => (
                  <details
                    key={i}
                    className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-ink-900">
                      {f.q}
                      <span className="ml-2 text-ink-400 transition-transform group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <div className="mt-3 text-[14.5px] leading-relaxed text-ink-700">
                      {f.a}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}
        </article>

        <aside className="space-y-6">
          <div className="surface-card p-6">
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-500">
              Award details
            </h3>
            <p className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink-900">
              {program.award}
            </p>
            <p className="mt-1 text-sm text-ink-600">since {program.since}</p>
          </div>

          {content.dates && (
            <div className="surface-card p-6">
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-500">
                Important dates
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {content.dates.map((d) => (
                  <li key={d.label} className="flex items-start gap-3">
                    <Calendar size={16} className="mt-0.5 text-ink-400" />
                    <div>
                      <p className="font-medium text-ink-900">{d.value}</p>
                      <p className="text-xs uppercase tracking-wider text-ink-500">
                        {d.label}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="surface-card p-6">
            <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-500">
              Eligibility
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {content.eligibility.map((e) => (
                <li key={e} className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="mt-0.5 text-crimson-600" />
                  <span className="text-ink-700">{e}</span>
                </li>
              ))}
            </ul>
          </div>

          {content.apply && (
            <div className="surface-card overflow-hidden">
              <a
                href={content.apply.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-3 bg-ink-900 px-6 py-5 text-white transition-colors hover:bg-ink-800"
              >
                <span className="text-sm font-medium">{content.apply.label}</span>
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
              {content.links && content.links.length > 0 && (
                <ul className="divide-y divide-ink-100 px-6 py-4 text-sm">
                  {content.links.map((l) => (
                    <li key={l.href} className="py-2">
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-ink-700 hover:text-ink-900"
                      >
                        {l.label} →
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
