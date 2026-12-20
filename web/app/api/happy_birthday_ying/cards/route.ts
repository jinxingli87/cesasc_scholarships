import { NextResponse } from "next/server";

import { CardGenerationError, generateCardImage } from "@/lib/birthday/openrouter";
import { buildPrompt, sanitizeGreeting } from "@/lib/birthday/prompt";
import { countGenerations, isStoreConfigured, listStoredCards, saveCard } from "@/lib/birthday/store";
import {
  DEFAULT_ASPECT_RATIO,
  MAX_GREETING_CHARS,
  isAspectRatio,
  toPublicCard,
} from "@/lib/birthday/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Hard ceilings on paid generations; deleted cards still count. */
const MAX_TOTAL_GENERATIONS = 400;
const MAX_GENERATIONS_PER_HOUR = 60;

function errorResponse(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

const GENERIC_ERROR = "Something went wrong while painting your card. Please try again.";

export async function GET() {
  if (!isStoreConfigured()) return NextResponse.json({ cards: [] });
  const cards = await listStoredCards();
  return NextResponse.json({ cards: cards.map(toPublicCard) });
}

export async function POST(request: Request) {
  let body: { greeting?: unknown; aspectRatio?: unknown };
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "Invalid request.");
  }

  const greeting = sanitizeGreeting(body.greeting);
  if (!greeting) {
    return errorResponse(
      400,
      `Please write a short greeting (up to ${MAX_GREETING_CHARS} characters).`,
    );
  }
  const aspectRatio = isAspectRatio(body.aspectRatio) ? body.aspectRatio : DEFAULT_ASPECT_RATIO;

  if (!process.env.OPENROUTER_API_KEY || !isStoreConfigured()) {
    console.error("[birthday] OPENROUTER_API_KEY or Blob store is not configured");
    return errorResponse(500, GENERIC_ERROR);
  }

  try {
    const { total, recent } = await countGenerations(Date.now() - 60 * 60 * 1000);
    if (total >= MAX_TOTAL_GENERATIONS) {
      return errorResponse(403, "The card wall is full — thank you for celebrating Ying!");
    }
    if (recent >= MAX_GENERATIONS_PER_HOUR) {
      return errorResponse(
        429,
        "Lots of cards are being painted right now — please try again in a few minutes.",
      );
    }

    const image = await generateCardImage(buildPrompt(greeting), aspectRatio);
    const { card, deleteToken } = await saveCard({ greeting, aspectRatio, image });
    return NextResponse.json({ card: toPublicCard(card), deleteToken }, { status: 201 });
  } catch (err) {
    console.error("[birthday] card generation failed", err);
    if (err instanceof CardGenerationError) {
      switch (err.kind) {
        case "refused":
          return errorResponse(
            422,
            "The painter couldn't use that text. Please try rewording your greeting.",
          );
        case "no_credits":
          return errorResponse(503, "Card painting is paused for now. Please check back later.");
        case "busy":
          return errorResponse(502, "The painter is busy. Please try again.");
        case "config":
          return errorResponse(500, GENERIC_ERROR);
      }
    }
    return errorResponse(500, GENERIC_ERROR);
  }
}
