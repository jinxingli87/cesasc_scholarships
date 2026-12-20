"use client";

import Image from "next/image";
import { Download, RotateCcw, Trash2 } from "lucide-react";

import { cardBoxStyle, type PublicCard } from "@/lib/birthday/types";

const buttonClass =
  "inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium ring-1 transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export function CardResult({
  card,
  onDelete,
  onDeleteAndRetry,
  deleting,
}: {
  card: PublicCard;
  onDelete: () => void;
  onDeleteAndRetry: () => void;
  deleting: boolean;
}) {
  return (
    <div className="surface-card p-3 sm:p-4">
      <div
        className="relative mx-auto w-full overflow-hidden rounded-xl bg-white"
        style={cardBoxStyle(card.aspectRatio)}
      >
        <Image
          src={card.imageUrl}
          alt={`Birthday card: ${card.greeting}`}
          fill
          sizes="(min-width: 768px) 720px, 100vw"
          className="object-contain"
          priority
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1 pb-1">
        <p className="text-sm text-ink-600">Your card is on the wall above.</p>
        <div className="flex flex-wrap gap-2">
          <a
            href={`${card.imageUrl}?download=1`}
            className={`${buttonClass} bg-white text-ink-800 ring-ink-200 hover:bg-ink-50`}
          >
            <Download size={15} aria-hidden /> Download
          </a>
          <button
            type="button"
            onClick={onDelete}
            disabled={deleting}
            className={`${buttonClass} bg-white text-crimson-700 ring-crimson-200 hover:bg-crimson-50`}
          >
            <Trash2 size={15} aria-hidden /> Delete
          </button>
          <button
            type="button"
            onClick={onDeleteAndRetry}
            disabled={deleting}
            className={`${buttonClass} bg-ink-900 text-white ring-ink-900 hover:bg-ink-800`}
          >
            <RotateCcw size={15} aria-hidden /> Delete &amp; try again
          </button>
        </div>
      </div>
    </div>
  );
}
