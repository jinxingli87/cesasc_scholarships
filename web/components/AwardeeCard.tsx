import Image from "next/image";
import { GraduationCap, Award, FileText, Users, AlertCircle } from "lucide-react";

import type { Awardee } from "@/lib/types";

export function AwardeeCard({ awardee }: { awardee: Awardee }) {
  const teamMates = awardee.team?.filter((t) => t !== awardee.name) ?? [];
  return (
    <article className="surface-card flex flex-col overflow-hidden">
      <div className="relative aspect-square w-full bg-gradient-to-br from-ink-100 to-ink-200">
        {awardee.portraitUrl ? (
          <Image
            src={awardee.portraitUrl}
            alt={`Portrait of ${awardee.name}`}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-ink-300">
            <GraduationCap size={36} />
          </div>
        )}
        {awardee.needsReview && (
          <span
            className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ink-600 shadow-soft ring-1 ring-ink-200"
            title="This record was auto-extracted from the journal PDF and is awaiting human review."
          >
            <AlertCircle size={10} /> needs review
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {(awardee.placement || awardee.category) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {awardee.placement && (
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-gold-50 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-gold-700 ring-1 ring-gold-100">
                <Award size={11} /> {awardee.placement}
              </span>
            )}
            {awardee.category && (
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-ink-50 px-2 py-0.5 text-[10.5px] font-medium uppercase tracking-wider text-ink-600 ring-1 ring-ink-100">
                {awardee.category}
              </span>
            )}
          </div>
        )}
        <h3 className="font-serif text-lg font-semibold tracking-tight text-ink-900">
          {awardee.name}
          {awardee.alias && (
            <span className="ml-1 text-base font-normal text-ink-500">
              ({awardee.alias})
            </span>
          )}
          {awardee.nameZh && (
            <span className="ml-2 font-sans text-sm font-normal text-ink-500">
              {awardee.nameZh}
            </span>
          )}
        </h3>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[13px] text-ink-600">
          {awardee.level && <span>{awardee.level}</span>}
          {awardee.affiliation && (
            <>
              {awardee.level && <span className="text-ink-300">·</span>}
              <span>{awardee.affiliation}</span>
            </>
          )}
        </div>
        {awardee.field && (
          <p className="text-[13px] text-ink-600">{awardee.field}</p>
        )}
        {awardee.essayTitle && (
          <p className="mt-1 flex items-start gap-1.5 text-[13px] italic text-ink-700">
            <FileText size={13} className="mt-0.5 shrink-0 text-ink-400" />
            <span>&ldquo;{awardee.essayTitle}&rdquo;</span>
          </p>
        )}
        {awardee.paper && (
          <p className="mt-1 flex items-start gap-1.5 text-[13px] italic text-ink-700">
            <FileText size={13} className="mt-0.5 shrink-0 text-ink-400" />
            <span>{awardee.paper}</span>
          </p>
        )}
        {awardee.bio && (
          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-700 line-clamp-5">
            {awardee.bio}
          </p>
        )}
        {teamMates.length > 0 && (
          <p className="mt-auto flex items-start gap-1.5 pt-2 text-[12px] text-ink-500">
            <Users size={12} className="mt-0.5 shrink-0" />
            <span>Team: {teamMates.join(", ")}</span>
          </p>
        )}
      </div>
    </article>
  );
}
