import type { MetadataRoute } from "next";

import { PROGRAMS } from "@/lib/programs";
import { getYearsForProgram } from "@/lib/data";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cesasc-scholarships.org";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
  ];

  for (const program of PROGRAMS) {
    entries.push({
      url: `${BASE_URL}/programs/${program.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    });
    entries.push({
      url: `${BASE_URL}/programs/${program.slug}/awardees`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
    entries.push({
      url: `${BASE_URL}/programs/${program.slug}/committee`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.6,
    });
    if (program.perYearAwardeePages) {
      const years = await getYearsForProgram(program.key);
      for (const year of years) {
        entries.push({
          url: `${BASE_URL}/programs/${program.slug}/awardees/${year}`,
          lastModified: now,
          changeFrequency: "yearly",
          priority: 0.7,
        });
      }
    }
  }

  return entries;
}
