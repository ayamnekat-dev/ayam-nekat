"use client";

import { useGameStore } from "@/store/gameStore";
import type { SessionPayload } from "@/lib/apiTypes";

async function parse(res: Response): Promise<SessionPayload> {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Permintaan gagal");
  return data as SessionPayload;
}

export function useWallet() {
  const hydrate = useGameStore((s) => s.hydrate);
  const setBusy = useGameStore((s) => s.setBusy);
  const setError = useGameStore((s) => s.setError);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Terjadi kesalahan");
    } finally {
      setBusy(false);
    }
  };

  return {
    refresh: () =>
      run(async () => {
        const data = await parse(await fetch("/api/session"));
        hydrate(data);
      }),
    start: (bet: number, risk: string) =>
      run(async () => {
        const data = await parse(
          await fetch("/api/game/start", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ bet, risk }),
          }),
        );
        hydrate(data);
      }),
    move: (gameId: string) =>
      run(async () => {
        const data = await parse(
          await fetch("/api/game/move", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gameId }),
          }),
        );
        hydrate(data);
      }),
    cashout: (gameId: string) =>
      run(async () => {
        const data = await parse(
          await fetch("/api/game/cashout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gameId }),
          }),
        );
        hydrate(data);
      }),
    changeSeed: (clientSeed: string) =>
      run(async () => {
        const data = await parse(
          await fetch("/api/seed", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ clientSeed }),
          }),
        );
        hydrate(data);
      }),
  };
}
