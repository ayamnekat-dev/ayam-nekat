"use client";

import { Button } from "@/components/ui/Button";
import { formatKoin } from "@/lib/format";
import { useGameStore } from "@/store/gameStore";

export function FooterBar() {
  const balance = useGameStore((s) => s.balance);
  const setHistoryOpen = useGameStore((s) => s.setHistoryOpen);
  const setSeedOpen = useGameStore((s) => s.setSeedOpen);

  return (
    <div className="mt-3 flex items-center justify-between text-sm text-white/80">
      <p>
        Balance: <span className="font-bold text-white">{formatKoin(balance)}</span>
      </p>
      <Button variant="ghost" className="rounded-full px-5 py-2" onClick={() => setHistoryOpen(true)}>
        Riwayat
      </Button>
      <button
        type="button"
        className="font-semibold text-yellow-300 hover:underline"
        onClick={() => setSeedOpen(true)}
      >
        Ubah Seed
      </button>
    </div>
  );
}
