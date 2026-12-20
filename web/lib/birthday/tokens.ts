import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function newDeleteToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function hashesEqual(aHex: string, bHex: string): boolean {
  const a = Buffer.from(aHex, "hex");
  const b = Buffer.from(bHex, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** True if `token` is the card's delete token or the organizer's admin token. */
export function canDelete(token: string, deleteTokenHash: string): boolean {
  if (!token) return false;
  const tokenHash = hashToken(token);
  if (hashesEqual(tokenHash, deleteTokenHash)) return true;

  const adminToken = process.env.BIRTHDAY_ADMIN_TOKEN;
  return Boolean(adminToken) && hashesEqual(tokenHash, hashToken(adminToken!));
}
