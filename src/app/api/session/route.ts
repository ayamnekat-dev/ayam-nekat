import { NextResponse } from "next/server";
import { getGame, getOrCreateSession } from "@/lib/server/store";
import { toPublic } from "@/lib/server/gameService";

export async function GET() {
  const session = await getOrCreateSession();
  const active = session.activeGameId ? getGame(session.activeGameId) : null;
  return NextResponse.json({
    balance: session.balance,
    clientSeed: session.clientSeed,
    nonce: session.nonce,
    history: session.history,
    game: active && active.status === "playing" ? toPublic(active) : null,
  });
}
