import type { Metadata } from "next";

import { BirthdayStudio } from "@/components/birthday/BirthdayStudio";
import { isStoreConfigured, listStoredCards } from "@/lib/birthday/store";
import { toPublicCard, type PublicCard } from "@/lib/birthday/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Happy Birthday, Ying" },
  description: "Birthday greetings for Ms. Ying Zhan, painted in pen and watercolor.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Happy Birthday, Ying",
    description: "Write a birthday wish for Ms. Ying Zhan and see it painted in pen and watercolor.",
    type: "website",
  },
};

async function loadCards(): Promise<PublicCard[]> {
  if (!isStoreConfigured()) return [];
  try {
    return (await listStoredCards()).map(toPublicCard);
  } catch (err) {
    console.error("[birthday] could not list cards", err);
    return [];
  }
}

export default async function HappyBirthdayYingPage() {
  const cards = await loadCards();

  return (
    <main className="relative min-h-screen overflow-hidden bg-gold-50/70 pb-16">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[520px] bg-[radial-gradient(circle_at_15%_10%,theme(colors.crimson.100),transparent_40%),radial-gradient(circle_at_85%_5%,theme(colors.gold.200),transparent_45%),radial-gradient(circle_at_50%_80%,theme(colors.ink.100),transparent_55%)] opacity-70"
        aria-hidden
      />

      <header className="relative mx-auto max-w-3xl px-5 pb-10 pt-20 text-center sm:px-6 sm:pt-28">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.28em] text-crimson-700">
          December 22
        </p>
        <h1 className="mt-4 text-balance font-serif text-4xl font-semibold tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
          Happy Birthday, Ms.&nbsp;Ying&nbsp;Zhan
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-ink-700 sm:text-lg">
          Thank you for the Ying Zhan GOG Scholarship and for championing grit, optimism, and
          gratitude. Write a few words below, and they&rsquo;ll be painted onto a pen-and-watercolor
          birthday card for her.
        </p>
      </header>

      <div className="relative">
        <BirthdayStudio initialCards={cards} />
      </div>

      <p className="relative mt-20 text-center text-xs text-ink-500">
        With love from friends at CESASC · 南加州中華科工學會
      </p>
    </main>
  );
}
