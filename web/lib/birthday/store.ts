import { randomBytes } from "node:crypto";
import { BlobNotFoundError, del, get, head, list, put, type ListBlobResultBlob } from "@vercel/blob";

import { IMAGE_MODEL, type GeneratedImage } from "@/lib/birthday/openrouter";
import { hashToken, newDeleteToken } from "@/lib/birthday/tokens";
import type { AspectRatio, StoredCard } from "@/lib/birthday/types";

const PREFIX = "happy_birthday_ying/";
const IMAGE_PREFIX = `${PREFIX}images/`;
const META_PREFIX = `${PREFIX}meta/`;
/** One marker per successful generation. Never deleted, so caps survive card deletions. */
const LOG_PREFIX = `${PREFIX}log/`;

const ID_PATTERN = /^\d{13}-[0-9a-f]{10}$/;

export function isStoreConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export function isValidCardId(id: string): boolean {
  return ID_PATTERN.test(id);
}

function metaPathname(id: string): string {
  return `${META_PREFIX}${id}.json`;
}

async function listAll(prefix: string): Promise<ListBlobResultBlob[]> {
  const blobs: ListBlobResultBlob[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

export async function listStoredCards(): Promise<StoredCard[]> {
  const metaBlobs = await listAll(META_PREFIX);
  const cards = await Promise.all(
    metaBlobs.map(async (blob) => {
      try {
        // Sidecars are written once and never overwritten, so their URLs are safe to cache.
        const res = await fetch(blob.url, { cache: "force-cache" });
        if (!res.ok) return null;
        return (await res.json()) as StoredCard;
      } catch (err) {
        console.error(`[birthday] could not read ${blob.pathname}`, err);
        return null;
      }
    }),
  );
  return cards
    .filter((card): card is StoredCard => card !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getStoredCard(id: string): Promise<StoredCard | null> {
  if (!isValidCardId(id)) return null;
  // head() asks the Blob API directly; reads alone can return a just-deleted sidecar from cache.
  try {
    await head(metaPathname(id));
  } catch (err) {
    if (err instanceof BlobNotFoundError) return null;
    throw err;
  }
  const result = await get(metaPathname(id), { access: "public", useCache: false });
  if (!result || result.statusCode !== 200) return null;
  return (await new Response(result.stream).json()) as StoredCard;
}

export async function countGenerations(sinceMs: number): Promise<{ total: number; recent: number }> {
  const logs = await listAll(LOG_PREFIX);
  const recent = logs.filter((blob) => new Date(blob.uploadedAt).getTime() >= sinceMs).length;
  return { total: logs.length, recent };
}

export async function saveCard(input: {
  greeting: string;
  aspectRatio: AspectRatio;
  image: GeneratedImage;
}): Promise<{ card: StoredCard; deleteToken: string }> {
  const id = `${Date.now()}-${randomBytes(5).toString("hex")}`;
  const deleteToken = newDeleteToken();

  await put(`${LOG_PREFIX}${id}.txt`, id, {
    access: "public",
    addRandomSuffix: false,
    contentType: "text/plain",
  });

  const extension = input.image.contentType === "image/png" ? "png" : "jpg";
  const imageBlob = await put(`${IMAGE_PREFIX}${id}.${extension}`, input.image.bytes, {
    access: "public",
    addRandomSuffix: true,
    contentType: input.image.contentType,
  });

  const card: StoredCard = {
    id,
    greeting: input.greeting,
    aspectRatio: input.aspectRatio,
    imageUrl: imageBlob.url,
    imagePathname: imageBlob.pathname,
    createdAt: new Date().toISOString(),
    model: IMAGE_MODEL,
    costUsd: input.image.costUsd,
    deleteTokenHash: hashToken(deleteToken),
  };

  try {
    await put(metaPathname(id), JSON.stringify(card), {
      access: "public",
      addRandomSuffix: false,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
  } catch (err) {
    await del(imageBlob.url).catch(() => {});
    throw err;
  }

  return { card, deleteToken };
}

export async function deleteStoredCard(card: StoredCard): Promise<void> {
  await del([card.imageUrl, metaPathname(card.id)]);
}
