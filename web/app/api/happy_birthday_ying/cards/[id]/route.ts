import { NextResponse } from "next/server";

import { deleteStoredCard, getStoredCard, isStoreConfigured } from "@/lib/birthday/store";
import { canDelete } from "@/lib/birthday/tokens";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  if (!isStoreConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 500 });
  }

  const card = await getStoredCard(params.id);
  if (!card) {
    return NextResponse.json({ error: "This card no longer exists." }, { status: 404 });
  }

  const token = request.headers.get("x-delete-token") ?? "";
  if (!canDelete(token, card.deleteTokenHash)) {
    return NextResponse.json({ error: "You can only delete your own cards." }, { status: 403 });
  }

  await deleteStoredCard(card);
  return new NextResponse(null, { status: 204 });
}
