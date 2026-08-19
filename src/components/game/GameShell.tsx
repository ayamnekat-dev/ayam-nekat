"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { ActionButtons } from "@/components/controls/ActionButtons";
import { BetControls } from "@/components/controls/BetControls";
import { FooterBar } from "@/components/controls/FooterBar";
import { HelpModal, HistoryModal, SeedModal } from "@/components/controls/Modals";
import { RiskSelector } from "@/components/controls/RiskSelector";
import { useWallet } from "@/hooks/useWallet";
import { useGameStore } from "@/store/gameStore";

const GameCanvas = dynamic(() => import("@/components/game/GameCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[42vh] min-h-[280px] items-center justify-center rounded-t-2xl bg-game-bg text-white/50">
      Memuat arena...
    </div>
  ),
});

export function GameShell() {
  const { refresh } = useWallet();
  const error = useGameStore((s) => s.error);

  useEffect(() => {
    void refresh();
    // session hydrate once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-3 py-4 md:px-6">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0e0c24] shadow-2xl">
        <GameCanvas />
        <div className="space-y-3 bg-gradient-to-b from-[#1a1540] to-[#12102c] p-4">
          <ActionButtons />
          <div className="grid gap-3 md:grid-cols-2">
            <BetControls />
            <RiskSelector />
          </div>
          {error && (
            <p className="rounded-xl bg-red-500/20 px-3 py-2 text-sm text-red-200">{error}</p>
          )}
          <FooterBar />
        </div>
      </div>
      <HistoryModal />
      <SeedModal />
      <HelpModal />
    </div>
  );
}
