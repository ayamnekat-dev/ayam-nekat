"use client";

import { GlassPanel } from "@/components/ui/GlassPanel";
import { RISK_LABELS, RISK_LEVELS, type RiskLevel } from "@/lib/gameConfig";
import { useGameStore } from "@/store/gameStore";

export function RiskSelector() {
  const risk = useGameStore((s) => s.risk);
  const setRisk = useGameStore((s) => s.setRisk);
  const playing = useGameStore((s) => s.game?.status === "playing");

  return (
    <GlassPanel>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/60">
        Seberani Apa?
      </p>
      <div className="grid grid-cols-4 gap-2">
        {RISK_LEVELS.map((level: RiskLevel) => (
          <button
            key={level}
            type="button"
            disabled={playing}
            onClick={() => setRisk(level)}
            className={`rounded-xl px-2 py-2 text-xs font-bold md:text-sm ${
              risk === level
                ? "bg-game-btnAction text-white shadow"
                : "bg-black/25 text-white/70 hover:bg-black/40"
            }`}
          >
            {RISK_LABELS[level]}
          </button>
        ))}
      </div>
    </GlassPanel>
  );
}
