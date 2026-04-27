/**
 * Data access layer.
 *
 * The site stores everything in two checked-in JSON files
 * (`web/data/awardees.json` and `web/data/reviewers.json`). They are produced
 * by `scripts/merge_data.py`, regenerated once per cycle, and bundled directly
 * into the Next.js build — no database, no runtime fetches.
 *
 * Functions here remain `async` so route handlers and `generateStaticParams`
 * can keep their existing `await`s; the cost is zero because each call
 * resolves synchronously on the next microtask.
 */
import type { ProgramKey } from "./programs";
import type { Awardee, Reviewer } from "./types";
import awardeesData from "@/data/awardees.json";
import reviewersData from "@/data/reviewers.json";

const AWARDEES = awardeesData as Awardee[];
const REVIEWERS = reviewersData as Reviewer[];

export async function getAwardeesByProgram(
  program: ProgramKey,
): Promise<Awardee[]> {
  return AWARDEES.filter((a) => a.program === program)
    .slice()
    .sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
}

export async function getAwardeesByProgramYear(
  program: ProgramKey,
  year: number,
): Promise<Awardee[]> {
  const all = await getAwardeesByProgram(program);
  return all.filter((a) => a.year === year);
}

export async function getYearsForProgram(
  program: ProgramKey,
): Promise<number[]> {
  const all = await getAwardeesByProgram(program);
  return Array.from(new Set(all.map((a) => a.year))).sort((a, b) => b - a);
}

export async function getReviewersByProgram(
  program: ProgramKey,
): Promise<Reviewer[]> {
  // Deduplicate by lowercase name within a program: a reviewer who served
  // multiple years should appear once with their `years` arrays merged.
  const byKey = new Map<string, Reviewer>();
  for (const r of REVIEWERS) {
    if (r.program !== program) continue;
    const key = r.name.trim().toLowerCase();
    const prev = byKey.get(key);
    if (prev) {
      byKey.set(key, {
        ...prev,
        years: Array.from(
          new Set([...(prev.years ?? []), ...(r.years ?? [])]),
        ).sort((a, b) => b - a),
        affiliation: prev.affiliation ?? r.affiliation,
        role: prev.role ?? r.role,
        degree: prev.degree ?? r.degree,
        nameZh: prev.nameZh ?? r.nameZh,
        alias: prev.alias ?? r.alias,
      });
    } else {
      byKey.set(key, { ...r });
    }
  }
  return Array.from(byKey.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

/** Build a stable React key for an awardee record. */
export function awardeeKey(a: Awardee): string {
  return (
    a.id ??
    `${a.program}-${a.year}-${a.name}-${a.placement ?? ""}-${a.category ?? ""}`
  );
}

/** Build a stable React key for a reviewer record. */
export function reviewerKey(r: Reviewer): string {
  return r.id ?? `${r.program}-${r.name}`;
}
