import { NextResponse } from "next/server";
import { cashoutGame } from "@/lib/server/gameService";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { session, game } = await cashoutGame(String(body.gameId ?? ""));
    return NextResponse.json({
      balance: session.balance,
      clientSeed: session.clientSeed,
      nonce: session.nonce,
      history: session.history,
      game,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal cashout";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
