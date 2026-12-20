"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { CardComposer } from "@/components/birthday/CardComposer";
import { CardGallery } from "@/components/birthday/CardGallery";
import { CardResult } from "@/components/birthday/CardResult";
import { PaintingPlaceholder } from "@/components/birthday/PaintingPlaceholder";
import { readOwnedCards, writeOwnedCards, type OwnedCard } from "@/lib/birthday/ownership";
import { DEFAULT_ASPECT_RATIO, type AspectRatio, type PublicCard } from "@/lib/birthday/types";

const API = "/api/happy_birthday_ying/cards";
const MAX_CARDS_PER_BROWSER = 5;
const CLIENT_TIMEOUT_MS = 90_000;
const NETWORK_ERROR = "We couldn't reach the painter. Please check your connection and try again.";

export function BirthdayStudio({ initialCards }: { initialCards: PublicCard[] }) {
  const [cards, setCards] = useState(initialCards);
  const [owned, setOwned] = useState<OwnedCard[]>([]);
  const [greeting, setGreeting] = useState("");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(DEFAULT_ASPECT_RATIO);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latest, setLatest] = useState<PublicCard | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Forget tokens for cards that no longer exist (e.g. removed by an organizer).
  useEffect(() => {
    const liveIds = new Set(initialCards.map((card) => card.id));
    const stillLive = readOwnedCards().filter((card) => liveIds.has(card.id));
    writeOwnedCards(stillLive);
    setOwned(stillLive);
  }, [initialCards]);

  const ownedIds = useMemo(() => new Set(owned.map((card) => card.id)), [owned]);
  const blockedReason =
    owned.length >= MAX_CARDS_PER_BROWSER
      ? "You've made several cards — thank you! Delete one to make another."
      : undefined;

  function updateOwned(next: OwnedCard[]) {
    writeOwnedCards(next);
    setOwned(next);
  }

  async function generate() {
    setGenerating(true);
    setError(null);
    setLatest(null);
    requestAnimationFrame(() =>
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
    );

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ greeting, aspectRatio }),
        signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }
      const card = data.card as PublicCard;
      updateOwned([...readOwnedCards(), { id: card.id, deleteToken: data.deleteToken }]);
      setCards((current) => [card, ...current]);
      setLatest(card);
      setGreeting("");
    } catch {
      setError(NETWORK_ERROR);
    } finally {
      setGenerating(false);
    }
  }

  async function deleteCard(card: PublicCard): Promise<boolean> {
    const token = readOwnedCards().find((item) => item.id === card.id)?.deleteToken;
    if (!token) return false;

    setDeletingId(card.id);
    setError(null);
    try {
      const res = await fetch(`${API}/${card.id}`, {
        method: "DELETE",
        headers: { "x-delete-token": token },
      });
      if (!res.ok && res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "We couldn't delete that card. Please try again.");
        if (res.status !== 403) return false;
      }
      updateOwned(readOwnedCards().filter((item) => item.id !== card.id));
      if (res.ok || res.status === 404) {
        setCards((current) => current.filter((item) => item.id !== card.id));
        setLatest((current) => (current?.id === card.id ? null : current));
      }
      return res.ok || res.status === 404;
    } catch {
      setError(NETWORK_ERROR);
      return false;
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDelete(card: PublicCard) {
    if (!window.confirm("Delete this card? This can't be undone.")) return;
    await deleteCard(card);
  }

  async function handleDeleteAndRetry(card: PublicCard) {
    if (!(await deleteCard(card))) return;
    setGreeting(card.greeting);
    setAspectRatio(card.aspectRatio);
    // Wait for the result panel to unmount so the scroll target doesn't move.
    requestAnimationFrame(() => {
      textareaRef.current?.focus({ preventScroll: true });
      textareaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  return (
    <>
      <section className="container-page" aria-labelledby="wall-heading">
        <div className="mb-8 text-center">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-crimson-700">
            The card wall
          </p>
          <h2
            id="wall-heading"
            className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink-900"
          >
            Wishes for Ying
          </h2>
          {cards.length > 0 && (
            <p className="mt-2 text-sm text-ink-500">
              {cards.length} {cards.length === 1 ? "card" : "cards"} so far
            </p>
          )}
        </div>
        <CardGallery
          cards={cards}
          ownedIds={ownedIds}
          deletingId={deletingId}
          onDelete={handleDelete}
        />
      </section>

      <section
        className="mx-auto mt-20 w-full max-w-3xl px-5 sm:px-6"
        aria-labelledby="composer-heading"
      >
        <div className="mb-8 text-center">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-crimson-700">
            Your card
          </p>
          <h2
            id="composer-heading"
            className="mt-2 font-serif text-3xl font-semibold tracking-tight text-ink-900"
          >
            Paint a wish for Ying
          </h2>
        </div>
        <CardComposer
          ref={textareaRef}
          greeting={greeting}
          onGreetingChange={setGreeting}
          aspectRatio={aspectRatio}
          onAspectRatioChange={setAspectRatio}
          onSubmit={generate}
          busy={generating}
          blockedReason={blockedReason}
          error={error}
        />
        <div ref={resultRef} aria-live="polite" className="scroll-mt-6">
          {generating && (
            <div className="mt-8">
              <PaintingPlaceholder aspectRatio={aspectRatio} />
            </div>
          )}
          {latest && !generating && (
            <div className="mt-8">
              <CardResult
                card={latest}
                deleting={deletingId === latest.id}
                onDelete={() => handleDelete(latest)}
                onDeleteAndRetry={() => handleDeleteAndRetry(latest)}
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
