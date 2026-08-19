import { NextResponse } from "next/server";
import { updateClientSeed } from "@/lib/server/gameService";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const session = await updateClientSeed(String(body.clientSeed ?? ""));
    return NextResponse.json({
      balance: session.balance,
      clientSeed: session.clientSeed,
      nonce: session.nonce,
      history: session.history,
      game: null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal ubah seed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
