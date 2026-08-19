import { NextResponse } from "next/server";
import { moveGame } from "@/lib/server/gameService";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { session, game } = await moveGame(String(body.gameId ?? ""));
    return NextResponse.json({
      balance: session.balance,
      clientSeed: session.clientSeed,
      nonce: session.nonce,
      history: session.history,
      game,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal maju";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
