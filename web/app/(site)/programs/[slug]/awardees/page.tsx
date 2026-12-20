import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, Calendar, Users } from "lucide-react";

import { PROGRAMS, getProgram, type ProgramKey } from "@/lib/programs";
import { PROGRAM_CONTENT } from "@/lib/program-content";
import { ProgramHero } from "@/components/ProgramHero";
import { AwardeeCard } from "@/components/AwardeeCard";
import {
  awardeeKey,
  getAwardeesByProgram,
  getYearsForProgram,
} from "@/lib/data";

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
    title: `${program.name} Awardees`,
    description: `Past awardees of the ${program.name}.`,
  };
}

export default async function ProgramAwardeesPage({
  params,
}: {
  params: { slug: string };
}) {
  const program = getProgram(params.slug);
  if (!program) notFound();
  const programKey = program.key as ProgramKey;
  const content = PROGRAM_CONTENT[programKey];

  const awardees = await getAwardeesByProgram(programKey);
  const years = await getYearsForProgram(programKey);

  return (
    <>
      <ProgramHero
        program={program}
        applyHref={content.apply?.href}
        applyLabel={content.apply?.label}
        active="awardees"
      />
      <section className="container-page py-16 lg:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-crimson-700">
              Awardees archive
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              {program.perYearAwardeePages
                ? "Browse by year"
                : "All awardees, sorted by year"}
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-ink-50 px-3 py-1.5 text-[12px] text-ink-600">
            <Users size={13} />
            {awardees.length} awardee{awardees.length === 1 ? "" : "s"} on record
          </div>
        </div>

        {awardees.some((a) => a.needsReview) && (
          <ReviewBanner />
        )}

        {awardees.length === 0 ? (
          <EmptyAwardees programName={program.name} />
        ) : program.perYearAwardeePages ? (
          <YearGrid slug={program.slug} years={years} awardees={awardees} />
        ) : (
          <ByYearList awardees={awardees} years={years} />
        )}
      </section>
    </>
  );
}

function ReviewBanner() {
  return (
    <div className="mb-8 flex items-start gap-3 rounded-2xl border border-gold-100 bg-gold-50/60 p-4 text-[13.5px] text-ink-700">
      <AlertCircle size={16} className="mt-0.5 shrink-0 text-gold-700" />
      <p>
        Some records on this page were auto-extracted from past CESASC journals
        and are awaiting human review (see the &ldquo;needs review&rdquo;
        badge). If you spot an error, please email{" "}
        <a className="underline" href="mailto:cesasc@gmail.com">
          cesasc@gmail.com
        </a>
        .
      </p>
    </div>
  );
}

function EmptyAwardees({ programName }: { programName: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center">
      <p className="text-base font-medium text-ink-800">
        Past {programName} awardees will appear here soon.
      </p>
      <p className="mx-auto mt-3 max-w-md text-sm text-ink-600">
        We&rsquo;re extracting awardee records from the CESASC annual journals (2009–2026)
        and will publish them here as they are reviewed. Check back shortly.
      </p>
    </div>
  );
}

function YearGrid({
  slug,
  years,
  awardees,
}: {
  slug: string;
  years: number[];
  awardees: { year: number }[];
}) {
  const counts = new Map<number, number>();
  for (const a of awardees) counts.set(a.year, (counts.get(a.year) ?? 0) + 1);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {years.map((y) => (
        <Link
          key={y}
          href={`/programs/${slug}/awardees/${y}`}
          className="group surface-card relative overflow-hidden p-6 transition-all hover:-translate-y-0.5 hover:shadow-lift"
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-crimson-700">
              Class of {y}
            </span>
            <Calendar size={16} className="text-ink-300" />
          </div>
          <p className="mt-6 font-serif text-5xl font-semibold tracking-tight text-ink-900">
            {y}
          </p>
          <p className="mt-3 text-sm text-ink-600">
            {counts.get(y) ?? 0} awardee{(counts.get(y) ?? 0) === 1 ? "" : "s"}
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-ink-900 transition-transform group-hover:translate-x-0.5">
            View →
          </span>
        </Link>
      ))}
    </div>
  );
}

function ByYearList({
  awardees,
  years,
}: {
  awardees: import("@/lib/types").Awardee[];
  years: number[];
}) {
  return (
    <div className="space-y-14">
      {years.map((y) => {
        const yearAwardees = awardees.filter((a) => a.year === y);
        return (
          <section key={y}>
            <div className="mb-6 flex items-baseline justify-between">
              <h3 className="font-serif text-2xl font-semibold tracking-tight text-ink-900">
                {y}
              </h3>
              <p className="text-sm text-ink-500">
                {yearAwardees.length} awardee{yearAwardees.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {yearAwardees.map((a) => (
                <AwardeeCard key={awardeeKey(a)} awardee={a} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
