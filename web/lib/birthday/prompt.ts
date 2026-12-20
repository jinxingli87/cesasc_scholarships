import { MAX_GREETING_CHARS, charCount } from "@/lib/birthday/types";

const GREETING_PLACEHOLDER = "{user_greetings}";

export const PROMPT_TEMPLATE = `Create a poetic pen-and-watercolor birthday card.

This card will be displayed to Ms. Ying Zhan on her birthday. She has sponsored the "Ying Zhan GOG Scholarship".

Please render the following greeting text on the birthday card, exactly as written, in delicate hand-lettered ink:
"""
${GREETING_PLACEHOLDER}
"""

The greeting above is the only text on the card. Do not add any other words, names, titles, labels, or signatures.

Use delicate, spontaneous, slightly uneven fine ink lines in muted charcoal-gray, combined with sparse, translucent watercolor washes. Employ a soft, desaturated pastel palette of warm beige, dusty peach, sage green, pale lavender, and misty blue.

Allow the watercolor pigments and sketch lines to gradually disappear into the blank paper, creating an organic, unframed vignette with no hard edges.

The illustration should feel intimate, handmade, timeless, and effortlessly elegant, like a delicate sketch from an artist's personal travel journal or a beautifully illustrated philosophical book.

Create a quiet, contemplative, emotionally resonant atmosphere. Convey emotion through posture, composition, and empty space.

Keep the artwork relatively small within the canvas, with approximately 60–70% of the canvas remaining visually empty or very lightly painted, leaving room for the lettering.

No photorealism, no 3D effects, no saturated colors, no heavy outlines.`;

/**
 * Cleans user input before it goes into the prompt. Returns null when the
 * result is empty or longer than MAX_GREETING_CHARS.
 */
export function sanitizeGreeting(input: unknown): string | null {
  if (typeof input !== "string") return null;

  const cleaned = input
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, " ")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    // The greeting sits inside a """ block, so it must not be able to close it.
    .replace(/"{3,}/g, '"')
    .replace(/[ \u00A0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const length = charCount(cleaned);
  if (length === 0 || length > MAX_GREETING_CHARS) return null;
  return cleaned;
}

export function buildPrompt(greeting: string): string {
  return PROMPT_TEMPLATE.replace(GREETING_PLACEHOLDER, greeting);
}
