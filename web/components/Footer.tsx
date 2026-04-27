import Link from "next/link";
import { PROGRAMS } from "@/lib/programs";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-ink-100 bg-ink-900 text-ink-100">
      <div className="container-page grid gap-10 py-14 lg:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-white text-ink-900 font-serif text-lg font-semibold">
              C
            </span>
            <div className="leading-tight">
              <p className="font-semibold tracking-tight">CESASC Scholarships</p>
              <p className="text-[11px] text-ink-300">
                南加州中華科工學會
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm text-ink-300">
            Chinese-American Engineers and Scientists Association of Southern
            California — supporting students through scholarships, prizes, and
            contests since 1962.
          </p>
          <a
            href="http://CESASC.org"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm text-ink-100 underline-offset-4 hover:underline"
          >
            CESASC.org →
          </a>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-300">
            Programs
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            {PROGRAMS.map((p) => (
              <li key={p.key}>
                <Link
                  href={`/programs/${p.slug}`}
                  className="text-ink-100 hover:text-white"
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-300">
            Connect
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a
                href="mailto:cesasc@gmail.com"
                className="text-ink-100 hover:text-white"
              >
                cesasc@gmail.com
              </a>
            </li>
            <li className="text-ink-300">
              CESASC Annual Convention
              <br />
              Hilton Arcadia, 123 W Huntington Dr,
              <br />
              Arcadia, CA 91007
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-700/50">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-300 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Chinese-American Engineers and Scientists
            Association of Southern California. All rights reserved.
          </p>
          <p>Built with care for the CESASC community.</p>
        </div>
      </div>
    </footer>
  );
}
