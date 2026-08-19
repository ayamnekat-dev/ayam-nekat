import type { RiskLevel } from "./gameConfig";

export type RoundStatus = "idle" | "playing" | "crashed" | "cashed_out";

export type HistoryItem = {
  id: string;
  bet: number;
  risk: RiskLevel;
  result: "crash" | "cashout";
  step: number;
  payout: number;
  multiplier: number | null;
  at: number;
};

export type PublicGame = {
  id: string;
  bet: number;
  risk: RiskLevel;
  currentStep: number;
  status: Exclude<RoundStatus, "idle">;
  multipliers: number[];
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  potentialWin: number;
  revealedServerSeed?: string;
  crashStep?: number;
};

export type SessionPayload = {
  balance: number;
  clientSeed: string;
  nonce: number;
  history: HistoryItem[];
  game: PublicGame | null;
};
