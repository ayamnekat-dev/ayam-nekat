"use client";

import { useGameEngine } from "@/hooks/useGameEngine";
import { useGameStore } from "@/store/gameStore";

export default function GameCanvas() {
  const hostRef = useGameEngine();
  const openHelp = useGameStore((s) => s.setHelpOpen);

  return (
    <div className="relative h-[42vh] min-h-[280px] w-full overflow-hidden rounded-t-2xl bg-game-bg md:h-[52vh]">
      <div ref={hostRef} className="h-full w-full" />
      <button
        type="button"
        aria-label="Cara bermain"
        onClick={() => openHelp(true)}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-yellow-400 text-sm font-black text-game-bg shadow"
      >
        ?
      </button>
    </div>
  );
}
