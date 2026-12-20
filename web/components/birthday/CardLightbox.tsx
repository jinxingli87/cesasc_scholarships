"use client";

import { useEffect, useRef } from "react";
import { Download, ExternalLink, X } from "lucide-react";

import type { PublicCard } from "@/lib/birthday/types";

const actionClass =
  "inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2 text-sm font-medium text-ink-800 shadow-sm ring-1 ring-ink-200 transition-colors hover:bg-white";

export function CardLightbox({
  card,
  onClose,
}: {
  card: PublicCard | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (card && !dialog.open) dialog.showModal();
    if (!card && dialog.open) dialog.close();
  }, [card]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label="Birthday card, full size"
      className="m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0 backdrop:bg-ink-900/85"
    >
      {card && (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-4 p-4 sm:p-8"
          onClick={(event) => {
            if (!(event.target as HTMLElement).closest("img, a, button")) onClose();
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-ink-800 shadow-sm ring-1 ring-ink-200 hover:bg-white sm:right-5 sm:top-5"
            aria-label="Close"
          >
            <X size={20} aria-hidden />
          </button>
          <div className="flex min-h-0 w-full flex-1 items-center justify-center">
            {/* The original file, not a resized copy, so the card shows at full resolution. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={card.imageUrl}
              alt={`Birthday card: ${card.greeting}`}
              className="max-h-full max-w-full rounded-lg bg-white shadow-2xl"
            />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <a
              href={card.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={actionClass}
            >
              <ExternalLink size={15} aria-hidden /> Open original
            </a>
            <a href={`${card.imageUrl}?download=1`} className={actionClass}>
              <Download size={15} aria-hidden /> Download
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
