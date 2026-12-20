export type OwnedCard = { id: string; deleteToken: string };

const STORAGE_KEY = "happy_birthday_ying:mine";

export function readOwnedCards(): OwnedCard[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is OwnedCard =>
        typeof item?.id === "string" && typeof item?.deleteToken === "string",
    );
  } catch {
    return [];
  }
}

export function writeOwnedCards(cards: OwnedCard[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch {
    // Private browsing or full storage: the card still exists, it just can't be deleted later.
  }
}
