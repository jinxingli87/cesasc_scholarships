import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";

import { PROGRAMS } from "@/lib/programs";
import { ProgramCard } from "@/components/ProgramCard";
import { Section } from "@/components/Section";
import awardeesData from "@/data/awardees.json";

const totalAwardees = (awardeesData as { year: number }[]).length;

const HERO_STATS = [
  { value: "60+", label: "Years of impact" },
  { value: "$400K+", label: "Awarded over the past decade" },
  { value: `${totalAwardees}+`, label: "Past awardees on record" },
  { value: `${PROGRAMS.length}`, label: "Active programs" },
];

const KEY_DATES_2026 = [
  {
    date: "Mar 20, 2026",
    label: "Application deadline",
    detail: "All scholarships, prizes & contests",
  },
  {
    date: "Mar 30, 2026",
    label: "Awardees announced",
    detail: "Winners notified by email",
  },
  {
    date: "Apr 25, 2026",
    label: "Annual Convention",
    detail: "Hilton Arcadia · Interdisciplinary Talk + Gala",
  },
];

const GALLERY = [
  {
    src: "/images/ceremonies/2026_cesasc_scholarship_ceremony.JPG",
    alt: "2026 CESASC Scholarship Ceremony",
    caption: "2026 CESASC Scholarship Ceremony",
  },
  {
    src: "/images/ceremonies/2019_cesasc_scholarship_ceremony.JPG",
    alt: "2019 CESASC Scholarship Ceremony",
    caption: "2019 CESASC Scholarship Ceremony",
  },
  {
    src: "/images/ceremonies/2019_steam_essay_contest_winner_ceremony.JPG",
    alt: "2019 STEAM Essay Contest Winners",
    caption: "2019 STEAM Essay Contest Winners",
  },
  {
    src: "/images/ceremonies/IMGb_0421_0.jpeg",
    alt: "CESASC Convention Group Photo",
    caption: "CESASC Annual Convention",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />
      <KeyDates />
      <Programs />
      <Mission />
      <Gallery />
      <ApplyCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 -z-10 bg-ink-radial"
        aria-hidden
      />
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,white,transparent_60%)]"
        aria-hidden
      />
      <div className="container-page pt-20 pb-24 sm:pt-28 sm:pb-32">
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.24em] text-crimson-700">
          Chinese-American Engineers & Scientists Association · Southern California
        </p>
        <h1 className="mt-5 max-w-4xl text-balance text-5xl font-serif font-semibold tracking-tight text-ink-900 sm:text-6xl lg:text-7xl">
          Scholarships, prizes, and contests
          <span className="text-crimson-700"> with a 60-year legacy.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-ink-700">
          CESASC has supported hundreds of young scientists, engineers,
          artists, and writers with annual scholarships and academic awards
          since 1962. Explore our six programs and meet the awardees who carry
          the legacy forward.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Link
            href="#programs"
            className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-ink-800"
          >
            Explore programs <ArrowUpRight size={16} />
          </Link>
          <Link
            href="#dates"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-5 py-3 text-sm font-medium text-ink-800 transition-colors hover:bg-ink-50"
          >
            2026 important dates
          </Link>
          <a
            href="http://CESASC.org"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-ink-700 hover:text-ink-900"
          >
            Visit CESASC.org →
          </a>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
          {HERO_STATS.map((s) => (
            <div key={s.label}>
              <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-500">
                {s.label}
              </dt>
              <dd className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink-900">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function KeyDates() {
  return (
    <Section
      id="dates"
      eyebrow="2026 calendar"
      title="Mark your calendar."
      description="The 2026 application cycle is now closed. Awardees will be celebrated at our 64th Annual Convention in Arcadia."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {KEY_DATES_2026.map((d) => (
          <div
            key={d.label}
            className="surface-card flex flex-col gap-3 p-6"
          >
            <div className="flex items-center gap-2 text-ink-500">
              <Calendar size={16} />
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.2em]">
                {d.label}
              </span>
            </div>
            <p className="font-serif text-2xl font-semibold tracking-tight text-ink-900">
              {d.date}
            </p>
            <p className="text-sm text-ink-600">{d.detail}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-2 text-sm text-ink-500">
        <MapPin size={15} />
        Hilton Arcadia · 123 W Huntington Dr, Arcadia, CA 91007
      </div>
    </Section>
  );
}

function Programs() {
  return (
    <Section
      id="programs"
      eyebrow="Six programs · one community"
      title="Programs for every stage and every discipline."
      description="From our flagship CESASC Scholarship for college and graduate students to brand-new programs for K-12 and pre-college talent — there is a path for every aspiring student."
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {PROGRAMS.map((p, i) => (
          <ProgramCard key={p.key} program={p} index={i} />
        ))}
      </div>
    </Section>
  );
}

function Mission() {
  return (
    <Section
      eyebrow="Our story"
      title="A 60-year tradition of mentorship and merit."
      description={
        <>
          Founded in 1962, the Chinese-American Engineers and Scientists
          Association of Southern California (CESASC) is one of the largest
          and longest-standing Chinese-American professional organizations in
          the region. Our scholarship foundation has awarded over $400,000 to
          more than four hundred outstanding students in the past decade
          alone.
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <article className="surface-card p-7">
          <h3 className="text-lg font-serif font-semibold text-ink-900">
            Merit & need
          </h3>
          <p className="mt-3 text-[14.5px] leading-relaxed text-ink-600">
            Awards are decided by an alumni-led committee on the basis of
            academic achievement, research contributions, financial need, and
            community involvement.
          </p>
        </article>
        <article className="surface-card p-7">
          <h3 className="text-lg font-serif font-semibold text-ink-900">
            Open to everyone
          </h3>
          <p className="mt-3 text-[14.5px] leading-relaxed text-ink-600">
            Our programs welcome students of all backgrounds and majors,
            including non-STEM disciplines and applicants outside the
            Chinese-American community.
          </p>
        </article>
        <article className="surface-card p-7">
          <h3 className="text-lg font-serif font-semibold text-ink-900">
            A lifelong network
          </h3>
          <p className="mt-3 text-[14.5px] leading-relaxed text-ink-600">
            Awardees join a community of past recipients, mentors, and
            scientists — many now leaders in academia, industry, and the
            arts.
          </p>
        </article>
      </div>
    </Section>
  );
}

function Gallery() {
  return (
    <Section
      eyebrow="In the moment"
      title="Recent ceremonies and celebrations."
      description="A glimpse into our annual convention, where awardees, scholars, and the CESASC family come together each year."
    >
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {GALLERY.map((g) => (
          <figure
            key={g.src}
            className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-ink-100"
          >
            <Image
              src={g.src}
              alt={g.alt}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/0 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 px-4 pb-4 text-[12px] font-medium tracking-wide text-white/95">
              {g.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

function ApplyCta() {
  return (
    <Section className="pb-32">
      <div className="surface-card relative overflow-hidden p-10 sm:p-14">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-crimson-50 via-white to-gold-50"
          aria-hidden
        />
        <div className="relative grid gap-8 lg:grid-cols-[1.1fr,1fr] lg:items-center">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-crimson-700">
              For students
            </p>
            <h2 className="mt-3 max-w-xl text-balance text-3xl font-serif font-semibold tracking-tight text-ink-900 sm:text-4xl">
              Looking ahead to the 2027 cycle?
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-600">
              Subscribe to CESASC announcements to be the first to know when
              applications open. Past awardees and reviewers are also welcome
              to join the alumni network.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <a
              href="mailto:cesasc@gmail.com"
              className="inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-medium text-white"
            >
              Email the committee
            </a>
            <Link
              href="/programs/cesasc"
              className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-5 py-3 text-sm font-medium text-ink-900"
            >
              Browse awardees
            </Link>
          </div>
        </div>
      </div>
    </Section>
  );
}
