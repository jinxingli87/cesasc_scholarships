"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

import { PROGRAMS } from "@/lib/programs";
import { cn } from "@/lib/cn";

const links = [
  { href: "/", label: "Home" },
  ...PROGRAMS.map((p) => ({ href: `/programs/${p.slug}`, label: p.name })),
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100/80 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink-900 text-white font-serif text-lg font-semibold tracking-tight transition-transform group-hover:scale-[1.04]">
            C
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-semibold tracking-tight text-ink-900">
              CESASC Scholarships
            </span>
            <span className="text-[11px] text-ink-500">
              南加州中華科工學會
            </span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 text-[13.5px]">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-full px-3.5 py-2 transition-colors",
                isActive(l.href)
                  ? "bg-ink-900 text-white"
                  : "text-ink-700 hover:bg-ink-100",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          className="lg:hidden inline-grid h-10 w-10 place-items-center rounded-lg border border-ink-200 text-ink-800"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <div className="lg:hidden border-t border-ink-100 bg-white">
          <nav className="container-page flex flex-col py-3 text-[15px]">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5",
                  isActive(l.href)
                    ? "bg-ink-900 text-white"
                    : "text-ink-700 hover:bg-ink-100",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
