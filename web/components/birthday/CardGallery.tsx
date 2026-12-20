"use client";

import { useState } from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";

import { CardLightbox } from "@/components/birthday/CardLightbox";
import { cn } from "@/lib/cn";
import { cssAspectRatio, type PublicCard } from "@/lib/birthday/types";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Los_Angeles",
});

export function CardGallery({
  cards,
  ownedIds,
  deletingId,
  onDelete,
}: {
  cards: PublicCard[];
  ownedIds: Set<string>;
  deletingId: string | null;
  onDelete: (card: PublicCard) => void;
}) {
  const [viewing, setViewing] = useState<PublicCard | null>(null);

  if (cards.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-ink-200 px-6 py-12 text-center font-serif text-lg text-ink-500">
        Be the first to paint a card for Ying!
      </p>
    );
  }

  return (
    <>
      <ul
        className={cn(
          "mx-auto columns-1 gap-6",
          cards.length === 1 && "max-w-xl",
          cards.length === 2 && "max-w-4xl sm:columns-2",
          cards.length >= 3 && "sm:columns-2 lg:columns-3",
        )}
      >
        {cards.map((card) => (
          <li key={card.id} className="mb-6 break-inside-avoid">
            <figure className="surface-card overflow-hidden p-2">
              <button
                type="button"
                onClick={() => setViewing(card)}
                className="relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-600"
                style={{ aspectRatio: cssAspectRatio(card.aspectRatio) }}
                aria-label="View this card full size"
              >
                <Image
                  src={card.imageUrl}
                  alt={`Birthday card: ${card.greeting}`}
                  fill
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  className="object-contain"
                />
              </button>
              <figcaption className="flex items-center justify-between gap-2 px-2 pb-1 pt-2.5 text-xs text-ink-500">
                <time dateTime={card.createdAt}>{dateFormat.format(new Date(card.createdAt))}</time>
                {ownedIds.has(card.id) && (
                  <button
                    type="button"
                    onClick={() => onDelete(card)}
                    disabled={deletingId === card.id}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-crimson-700 hover:bg-crimson-50 disabled:opacity-50"
                    aria-label="Delete this card"
                  >
                    <Trash2 size={13} aria-hidden /> Delete
                  </button>
                )}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <CardLightbox card={viewing} onClose={() => setViewing(null)} />
    </>
  );
}
