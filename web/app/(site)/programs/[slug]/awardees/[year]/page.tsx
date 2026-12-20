import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle } from "lucide-react";

import { PROGRAMS, getProgram, type ProgramKey } from "@/lib/programs";
import { PROGRAM_CONTENT } from "@/lib/program-content";
import { ProgramHero } from "@/components/ProgramHero";
import { AwardeeCard } from "@/components/AwardeeCard";
import {
  awardeeKey,
  getAwardeesByProgramYear,
  getYearsForProgram,
} from "@/lib/data";

/**
 * Generate static params for the per-year awardee pages. Only emit for the
 * CESASC Scholarship program where each year has its own page.
 */
export async function generateStaticParams() {
  const params: { slug: string; year: string }[] = [];
  for (const p of PROGRAMS) {
    if (!p.perYearAwardeePages) continue;
    const years = await getYearsForProgram(p.key);
    for (const y of years) {
      params.push({ slug: p.slug, year: String(y) });
    }
  }
  return params;
}

export function generateMetadata({
  params,
}: {
  params: { slug: string; year: string };
}): Metadata {
  const program = getProgram(params.slug);
  if (!program) return {};
  return {
    title: `${program.name} ${params.year} Awardees`,
    description: `${params.year} ${program.name} awardees.`,
  };
}

export default async function AwardeesByYearPage({
  params,
}: {
  params: { slug: string; year: string };
}) {
  const program = getProgram(params.slug);
  if (!program) notFound();
  const yearNum = Number(params.year);
  if (!Number.isFinite(yearNum)) notFound();

  const programKey = program.key as ProgramKey;
  const content = PROGRAM_CONTENT[programKey];
  const awardees = await getAwardeesByProgramYear(programKey, yearNum);
  const years = await getYearsForProgram(programKey);
  const yearIndex = years.indexOf(yearNum);
  const prev = yearIndex >= 0 ? years[yearIndex + 1] : undefined;
  const next = yearIndex > 0 ? years[yearIndex - 1] : undefined;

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
            <Link
              href={`/programs/${program.slug}/awardees`}
              className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500 hover:text-ink-900"
            >
              ← All years
            </Link>
            <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl">
              {yearNum} Awardees
            </h2>
            <p className="mt-2 text-sm text-ink-600">
              {awardees.length} awardee{awardees.length === 1 ? "" : "s"} ·{" "}
              {program.name}
            </p>
          </div>
          <div className="flex gap-2 text-sm">
            {prev && (
              <Link
                href={`/programs/${program.slug}/awardees/${prev}`}
                className="rounded-full border border-ink-200 bg-white px-4 py-2 hover:bg-ink-50"
              >
                ← {prev}
              </Link>
            )}
            {next && (
              <Link
                href={`/programs/${program.slug}/awardees/${next}`}
                className="rounded-full border border-ink-200 bg-white px-4 py-2 hover:bg-ink-50"
              >
                {next} →
              </Link>
            )}
          </div>
        </div>

        {awardees.some((a) => a.needsReview) && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-gold-100 bg-gold-50/60 p-4 text-[13.5px] text-ink-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-gold-700" />
            <p>
              Records on this page were auto-extracted from the {yearNum} CESASC
              journal and are awaiting human review. If you spot an error,
              please email{" "}
              <a className="underline" href="mailto:cesasc@gmail.com">
                cesasc@gmail.com
              </a>
              .
            </p>
          </div>
        )}

        {awardees.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center text-sm text-ink-600">
            No awardee records on file for {yearNum}. They will be published once
            the {yearNum} journal has been processed.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {awardees.map((a) => (
              <AwardeeCard key={awardeeKey(a)} awardee={a} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
