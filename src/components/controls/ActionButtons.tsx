"use client";

import { Button } from "@/components/ui/Button";
import { useWallet } from "@/hooks/useWallet";
import { useGameStore } from "@/store/gameStore";

export function ActionButtons() {
  const game = useGameStore((s) => s.game);
  const betAmount = useGameStore((s) => s.betAmount);
  const risk = useGameStore((s) => s.risk);
  const busy = useGameStore((s) => s.busy);
  const { start, move, cashout } = useWallet();
  const playing = game?.status === "playing";
  const canCashout = playing && (game?.currentStep ?? 0) > 0;
  const atEnd = playing && game && game.currentStep >= game.multipliers.length;

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      {!playing ? (
        <Button
          variant="start"
          disabled={busy}
          className="flex-1 py-4 text-base"
          onClick={() => start(betAmount, risk)}
        >
          Start Game!
        </Button>
      ) : (
        <Button
          variant="start"
          disabled={busy || !canCashout}
          className="flex-1 py-4 text-base"
          onClick={() => game && cashout(game.id)}
        >
          Cashout {canCashout ? `${game.potentialWin}` : ""}
        </Button>
      )}
      <Button
        variant="action"
        disabled={busy || !playing || Boolean(atEnd)}
        className="flex-1 py-4 text-base"
        onClick={() => game && move(game.id)}
      >
        Maju »
      </Button>
    </div>
  );
}
