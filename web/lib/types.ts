import type { ProgramKey } from "./programs";

/** A single awardee record (one row per program-year-person). */
export interface Awardee {
  /** Optional stable identifier (assigned in DB; absent in seed JSON). */
  id?: string;
  program: ProgramKey;
  year: number;
  /** Display name in primary script (English/pinyin). */
  name: string;
  /** Optional Chinese name shown in parentheses. */
  nameZh?: string;
  /** Optional preferred English nickname (e.g. "Claire" for Yuxin Chen). */
  alias?: string;
  /** e.g. "Ph.D. candidate", "Undergraduate", "12th Grade". */
  level?: string;
  /** e.g. "Caltech", "UCLA", "Arcadia High School". */
  affiliation?: string;
  /** Major or research area. */
  field?: string;
  /** Optional bio or citation paragraph. */
  bio?: string;
  /** Optional path under /public/awardees/<program>/<year>/<slug>.jpg */
  portraitUrl?: string;
  /** Sub-program/category (e.g. "Lisa Lu Foundation Scholarship", "JHJ Prize in Chemistry"). */
  category?: string;
  /** Award placement when applicable (e.g. "1st Place"). */
  placement?: string;
  /** Essay/project title (STEAM, AI Challenge). */
  essayTitle?: string;
  /** Paper / publication title (JHJ Prize). */
  paper?: string;
  /** Team members for collaborative submissions. */
  team?: string[];
  /** Source PDF for traceability. */
  source?: string;
  /** True when the record was auto-extracted and not yet hand-verified. */
  needsReview?: boolean;
}

/** A reviewer / committee alumnus across one-or-more years. */
export interface Reviewer {
  /** Optional stable identifier (assigned in DB; absent in seed JSON). */
  id?: string;
  program: ProgramKey;
  /** Display name. */
  name: string;
  /** Optional Chinese name. */
  nameZh?: string;
  /** Optional preferred English nickname. */
  alias?: string;
  /** Optional academic degree (Ph.D., M.S., M.F.A., …). */
  degree?: string;
  /** Years they served. */
  years: number[];
  /** Title / affiliation. */
  affiliation?: string;
  /** Optional one-line role summary. */
  role?: string;
  /** True when the record was auto-extracted and not yet hand-verified. */
  needsReview?: boolean;
}

/** Aggregated dataset for the entire site. */
export interface SiteData {
  awardees: Awardee[];
  reviewers: Reviewer[];
}
