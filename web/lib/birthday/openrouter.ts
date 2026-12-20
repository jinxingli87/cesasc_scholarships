import type { AspectRatio } from "@/lib/birthday/types";

export const IMAGE_MODEL = "bytedance-seed/seedream-5-0-flash";
const IMAGES_ENDPOINT = "https://openrouter.ai/api/v1/images";
const REQUEST_TIMEOUT_MS = 55_000;

export type GenerationFailure = "refused" | "no_credits" | "busy" | "config";

export class CardGenerationError extends Error {
  constructor(
    public readonly kind: GenerationFailure,
    message: string,
  ) {
    super(message);
    this.name = "CardGenerationError";
  }
}

export type GeneratedImage = {
  bytes: Buffer;
  contentType: string;
  costUsd?: number;
};

type ImagesResponse = {
  data?: { b64_json?: string; url?: string; media_type?: string }[];
  usage?: { cost?: number };
};

function failureForStatus(status: number): GenerationFailure {
  if (status === 401 || status === 403) return "config";
  if (status === 402) return "no_credits";
  if (status === 400 || status === 422) return "refused";
  return "busy";
}

export async function generateCardImage(
  prompt: string,
  aspectRatio: AspectRatio,
): Promise<GeneratedImage> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new CardGenerationError("config", "OPENROUTER_API_KEY is not set");
  }

  let res: Response;
  try {
    res = await fetch(IMAGES_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://scholarship.cesasc.org",
        "X-Title": "CESASC - Happy Birthday Ying",
      },
      body: JSON.stringify({
        model: IMAGE_MODEL,
        prompt,
        resolution: "1K",
        aspect_ratio: aspectRatio,
        output_format: "jpeg",
        response_format: "b64_json",
        n: 1,
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    throw new CardGenerationError("busy", `OpenRouter request failed: ${String(err)}`);
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new CardGenerationError(
      failureForStatus(res.status),
      `OpenRouter returned ${res.status}: ${detail.slice(0, 1000)}`,
    );
  }

  const payload = (await res.json()) as ImagesResponse;
  const image = payload.data?.[0];
  const contentType = image?.media_type ?? "image/jpeg";
  const costUsd = payload.usage?.cost;

  if (image?.b64_json) {
    return { bytes: Buffer.from(image.b64_json, "base64"), contentType, costUsd };
  }

  // OpenRouter's URLs expire after 24 hours, so copy the bytes instead of storing the URL.
  if (image?.url) {
    const download = await fetch(image.url, { cache: "no-store" });
    if (!download.ok) {
      throw new CardGenerationError("busy", `Image download failed: ${download.status}`);
    }
    return { bytes: Buffer.from(await download.arrayBuffer()), contentType, costUsd };
  }

  throw new CardGenerationError("refused", "OpenRouter returned no image");
}
