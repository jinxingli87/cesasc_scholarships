/**
 * Canonical metadata for the six CESASC scholarship / contest programs.
 * Order is fixed and matches the requested navbar order.
 */

export type ProgramKey =
  | "cesasc"
  | "lisa-lu"
  | "jhj"
  | "gog"
  | "steam"
  | "ai-challenge";

export interface Program {
  key: ProgramKey;
  /** URL slug used under /programs/[slug]/ */
  slug: ProgramKey;
  /** Display name on the navbar and page titles. */
  name: string;
  /** Short tagline for cards. */
  tagline: string;
  /** Award amount label. */
  award: string;
  /** Year the program started (approximate where noted). */
  since: number | string;
  /** A 1-sentence description for the home grid. */
  blurb: string;
  /** Tailwind gradient classes for the program hero. */
  gradient: string;
  /** Accent color (Tailwind class fragment, e.g. `crimson`, `gold`). */
  accent: "crimson" | "gold" | "ink";
  /** True for programs where every year has its own awardees page. */
  perYearAwardeePages: boolean;
  /** Eligibility short text. */
  eligibility: string;
  /** External application form (if any) for 2026. */
  applyUrl?: string;
}

export const PROGRAMS: Program[] = [
  {
    key: "cesasc",
    slug: "cesasc",
    name: "CESASC Scholarship",
    tagline: "Our flagship scholarship — over 50 years and counting.",
    award: "$1,200 × 10",
    since: 1962,
    blurb:
      "Awarded annually since the early 1970s to undergraduate (sophomore+) and graduate students of all majors, including non-STEM disciplines.",
    gradient: "from-ink-50 via-ink-100 to-ink-200",
    accent: "ink",
    perYearAwardeePages: true,
    eligibility:
      "Sophomores and above (undergraduate) and graduate students. All majors welcome. Previous CESASC Scholarship awardees are not eligible to reapply.",
    applyUrl: "https://forms.gle/Z2QrvvyrYDUAA7sA8",
  },
  {
    key: "lisa-lu",
    slug: "lisa-lu",
    name: "Lisa Lu Scholarship",
    tagline: "Supporting students in the arts since 2020.",
    award: "$1,000 × 3",
    since: 2020,
    blurb:
      "Endowed by the Lisa Lu Foundation, awarded to students in fine art, film, music, media and other creative fields.",
    gradient: "from-crimson-50 via-crimson-100 to-crimson-200",
    accent: "crimson",
    perYearAwardeePages: false,
    eligibility:
      "Sophomores and above majoring in arts (fine art, film, music, media, etc.). Students of all backgrounds welcome.",
  },
  {
    key: "jhj",
    slug: "jhj",
    name: "Jonathan H. Jiang Prize",
    tagline: "Spotlighting young talents in fundamental science.",
    award: "$1,500 × 2",
    since: 2021,
    blurb:
      "Endowed by the Jonathan H. Jiang Foundation. Awarded to early-career researchers under 26 with first-author publications in math, physics, or chemistry.",
    gradient: "from-ink-50 via-gold-50 to-gold-100",
    accent: "gold",
    perYearAwardeePages: false,
    eligibility:
      "Awardees no older than 26 with at least one first-author publication in mathematics, physics, or chemistry.",
  },
  {
    key: "gog",
    slug: "gog",
    name: "Ying Zhan GOG\u00A0Scholarship",
    tagline: "Grit • Optimism • Gratitude — new in 2026.",
    award: "$3,000",
    since: 2026,
    blurb:
      "Endowed by Ying Zhan. Recognizes high school and undergraduate students whose lives embody grit, optimism, and gratitude.",
    gradient: "from-gold-50 via-gold-100 to-crimson-100",
    accent: "gold",
    perYearAwardeePages: false,
    eligibility:
      "High school and undergraduate students who exemplify grit, optimism, and gratitude.",
  },
  {
    key: "steam",
    slug: "steam",
    name: "STEAM Essay Contest",
    tagline: "K–12 essay contest at the intersection of STEM and the arts.",
    award: "$1,000 / $500 / $250",
    since: 2020,
    blurb:
      "Open to all K–12 students. Multiple prize tiers awarded for elementary, middle, and high school divisions.",
    gradient: "from-ink-50 via-ink-100 to-crimson-100",
    accent: "crimson",
    perYearAwardeePages: false,
    eligibility:
      "Open to all K-12 students. Submit an essay or project at the intersection of science, technology, engineering, the arts and mathematics.",
  },
  {
    key: "ai-challenge",
    slug: "ai-challenge",
    name: "CESASC AI Challenge",
    tagline: "AI for social good — new in 2026.",
    award: "$1,000 / $500 / $250",
    since: 2026,
    blurb:
      "Open to middle and high school students. Build AI solutions that make society better.",
    gradient: "from-ink-100 via-ink-200 to-gold-100",
    accent: "ink",
    perYearAwardeePages: false,
    eligibility:
      "Open to middle school and high school students with multi-tiered prizes in concept and technical tracks.",
  },
];

export const PROGRAMS_BY_KEY: Record<ProgramKey, Program> = Object.fromEntries(
  PROGRAMS.map((p) => [p.key, p]),
) as Record<ProgramKey, Program>;

export function getProgram(slug: string): Program | undefined {
  return PROGRAMS_BY_KEY[slug as ProgramKey];
}
