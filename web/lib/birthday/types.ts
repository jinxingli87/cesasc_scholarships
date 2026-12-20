export const ASPECT_RATIOS = ["2:1", "16:9", "3:2", "4:3", "1:1", "3:4", "2:3", "9:16"] as const;
export type AspectRatio = (typeof ASPECT_RATIOS)[number];
export const DEFAULT_ASPECT_RATIO: AspectRatio = "2:1";

export const ASPECT_RATIO_LABELS: Record<AspectRatio, string> = {
  "2:1": "Wide",
  "16:9": "Screen",
  "3:2": "Postcard",
  "4:3": "Classic",
  "1:1": "Square",
  "3:4": "Portrait",
  "2:3": "Tall",
  "9:16": "Phone",
};

export const MAX_GREETING_CHARS = 1000;

export function isAspectRatio(value: unknown): value is AspectRatio {
  return typeof value === "string" && (ASPECT_RATIOS as readonly string[]).includes(value);
}

/** Value for the CSS `aspect-ratio` property, e.g. "2:1" → "2 / 1". */
export function cssAspectRatio(ratio: AspectRatio): string {
  return ratio.replace(":", " / ");
}

/** Box style that keeps the card's true shape while capping its height. */
export function cardBoxStyle(ratio: AspectRatio, maxHeight = "75vh") {
  const [w, h] = ratio.split(":");
  return { aspectRatio: `${w} / ${h}`, maxWidth: `calc(${maxHeight} * ${w} / ${h})` };
}

/** Counts user-perceived characters so CJK and emoji count as one each. */
export function charCount(text: string): number {
  return Array.from(text).length;
}

/** Stored in Blob as happy_birthday_ying/meta/<id>.json */
export type StoredCard = {
  id: string;
  greeting: string;
  aspectRatio: AspectRatio;
  imageUrl: string;
  imagePathname: string;
  createdAt: string;
  model: string;
  costUsd?: number;
  /** sha256(deleteToken) as hex. Never sent to the client. */
  deleteTokenHash: string;
};

export type PublicCard = Omit<StoredCard, "deleteTokenHash" | "costUsd" | "imagePathname">;

export function toPublicCard(card: StoredCard): PublicCard {
  return {
    id: card.id,
    greeting: card.greeting,
    aspectRatio: card.aspectRatio,
    imageUrl: card.imageUrl,
    createdAt: card.createdAt,
    model: card.model,
  };
}
