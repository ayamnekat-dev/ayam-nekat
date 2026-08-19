"use client";

import { Button } from "@/components/ui/Button";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { clampBet } from "@/lib/format";
import { useGameStore } from "@/store/gameStore";

export function BetControls() {
  const betAmount = useGameStore((s) => s.betAmount);
  const balance = useGameStore((s) => s.balance);
  const playing = useGameStore((s) => s.game?.status === "playing");
  const setBet = useGameStore((s) => s.setBet);

  const update = (value: number) => setBet(clampBet(value, Math.max(balance, betAmount)));

  return (
    <GlassPanel>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/60">
        Modal Tempur
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="chip"
          disabled={playing}
          className="px-3"
          onClick={() => update(betAmount - 50)}
        >
          ‹
        </Button>
        <div className="flex-1 rounded-xl bg-black/30 px-3 py-2 text-center text-sm font-bold text-white">
          Koin {betAmount}
        </div>
        <Button
          variant="chip"
          disabled={playing}
          className="px-3"
          onClick={() => update(betAmount + 50)}
        >
          ›
        </Button>
        <Button variant="chip" disabled={playing} onClick={() => update(Math.floor(betAmount / 2))}>
          1/2
        </Button>
        <Button variant="chip" disabled={playing} onClick={() => update(betAmount * 2)}>
          2x
        </Button>
        <Button variant="chip" disabled={playing} onClick={() => update(balance)}>
          MAX
        </Button>
      </div>
    </GlassPanel>
  );
}
