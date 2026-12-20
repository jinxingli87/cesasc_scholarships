import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Users } from "lucide-react";

import { PROGRAMS, getProgram, type ProgramKey } from "@/lib/programs";
import { PROGRAM_CONTENT } from "@/lib/program-content";
import { ProgramHero } from "@/components/ProgramHero";
import { getReviewersByProgram, reviewerKey } from "@/lib/data";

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
    title: `${program.name} Committee Alumni`,
    description: `Past reviewers and committee members for the ${program.name}.`,
  };
}

export default async function CommitteePage({
  params,
}: {
  params: { slug: string };
}) {
  const program = getProgram(params.slug);
  if (!program) notFound();
  const programKey = program.key as ProgramKey;
  const content = PROGRAM_CONTENT[programKey];
  const reviewers = await getReviewersByProgram(programKey);

  return (
    <>
      <ProgramHero
        program={program}
        applyHref={content.apply?.href}
        applyLabel={content.apply?.label}
        active="committee"
      />
      <section className="container-page py-16 lg:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-crimson-700">
              Committee alumni
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
              The reviewers behind {program.name}
            </h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-600">
              The deduplicated list of every reviewer and committee member who
              has served {program.name} across the years.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-ink-50 px-3 py-1.5 text-[12px] text-ink-600">
            <Users size={13} /> {reviewers.length} member
            {reviewers.length === 1 ? "" : "s"}
          </div>
        </div>

        {reviewers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center">
            <p className="text-base font-medium text-ink-800">
              Committee alumni will appear here soon.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-ink-600">
              We&rsquo;re compiling reviewers from past CESASC journals. Their
              service across multiple years will be deduplicated automatically.
            </p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reviewers.map((r) => (
              <li
                key={reviewerKey(r)}
                className="surface-card flex flex-col gap-2 p-5"
              >
                <h3 className="font-serif text-lg font-semibold tracking-tight text-ink-900">
                  {r.name}
                  {r.degree && (
                    <span className="ml-1 text-sm font-normal text-ink-500">
                      , {r.degree}
                    </span>
                  )}
                  {r.alias && (
                    <span className="ml-1 text-sm font-normal text-ink-500">
                      ({r.alias})
                    </span>
                  )}
                  {r.nameZh && (
                    <span className="ml-2 font-sans text-sm font-normal text-ink-500">
                      {r.nameZh}
                    </span>
                  )}
                </h3>
                {r.role && (
                  <p className="text-[12.5px] font-medium uppercase tracking-wider text-crimson-700">
                    {r.role}
                  </p>
                )}
                {r.affiliation && (
                  <p className="text-[13.5px] leading-relaxed text-ink-600">
                    {r.affiliation}
                  </p>
                )}
                <div className="mt-1 flex flex-wrap gap-1">
                  {r.years
                    .slice()
                    .sort((a, b) => b - a)
                    .map((y) => (
                      <span
                        key={y}
                        className="rounded-full bg-ink-50 px-2 py-0.5 text-[11px] font-medium text-ink-700"
                      >
                        Served {y}
                      </span>
                    ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
