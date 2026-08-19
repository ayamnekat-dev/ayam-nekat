import { create } from "zustand";
import type { HistoryItem, PublicGame, SessionPayload } from "@/lib/apiTypes";
import { buildMultipliers, type RiskLevel } from "@/lib/gameConfig";

type GameStore = {
  balance: number;
  betAmount: number;
  risk: RiskLevel;
  busy: boolean;
  error: string | null;
  historyOpen: boolean;
  seedOpen: boolean;
  helpOpen: boolean;
  clientSeed: string;
  nonce: number;
  history: HistoryItem[];
  game: PublicGame | null;
  previewMultipliers: number[];
  hydrate: (payload: SessionPayload) => void;
  setBet: (value: number) => void;
  setRisk: (risk: RiskLevel) => void;
  setBusy: (busy: boolean) => void;
  setError: (error: string | null) => void;
  setHistoryOpen: (open: boolean) => void;
  setSeedOpen: (open: boolean) => void;
  setHelpOpen: (open: boolean) => void;
};

export const useGameStore = create<GameStore>((set, get) => ({
  balance: 0,
  betAmount: 200,
  risk: "easy",
  busy: false,
  error: null,
  historyOpen: false,
  seedOpen: false,
  helpOpen: false,
  clientSeed: "",
  nonce: 0,
  history: [],
  game: null,
  previewMultipliers: buildMultipliers("easy"),
  hydrate: (payload) => {
    const risk = payload.game?.risk ?? get().risk;
    set({
      balance: payload.balance,
      clientSeed: payload.clientSeed,
      nonce: payload.nonce,
      history: payload.history,
      game: payload.game,
      previewMultipliers: payload.game?.multipliers ?? buildMultipliers(risk),
      error: null,
    });
  },
  setBet: (value) => set({ betAmount: value }),
  setRisk: (risk) =>
    set({
      risk,
      previewMultipliers: get().game?.status === "playing" ? get().previewMultipliers : buildMultipliers(risk),
    }),
  setBusy: (busy) => set({ busy }),
  setError: (error) => set({ error }),
  setHistoryOpen: (historyOpen) => set({ historyOpen }),
  setSeedOpen: (seedOpen) => set({ seedOpen }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
}));
