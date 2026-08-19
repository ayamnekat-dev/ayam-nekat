import { generateSeed, hashSeed, resolveCrashStep } from "@/lib/provablyFair";
import { RISK_LEVELS, buildMultipliers, type RiskLevel } from "@/lib/gameConfig";
import type { PublicGame } from "@/lib/apiTypes";
import {
  getGame,
  getOrCreateSession,
  saveGame,
  saveSession,
  type GameRecord,
} from "@/lib/server/store";

function isRisk(value: unknown): value is RiskLevel {
  return typeof value === "string" && (RISK_LEVELS as readonly string[]).includes(value);
}

export function toPublic(game: GameRecord, reveal = false): PublicGame {
  const multiplier = game.currentStep > 0 ? game.multipliers[game.currentStep - 1] : 0;
  const ended = game.status === "crashed" || game.status === "cashed_out";
  return {
    id: game.id,
    bet: game.bet,
    risk: game.risk,
    currentStep: game.currentStep,
    status: game.status,
    multipliers: game.multipliers,
    serverSeedHash: game.serverSeedHash,
    clientSeed: game.clientSeed,
    nonce: game.nonce,
    potentialWin: Math.round(game.bet * multiplier * 100) / 100,
    revealedServerSeed: reveal || ended ? game.serverSeed : undefined,
    crashStep: reveal || ended ? game.crashStep : undefined,
  };
}

export async function startGame(bet: number, risk: unknown) {
  if (!isRisk(risk)) throw new Error("Risk level tidak valid");
  if (!Number.isFinite(bet) || bet < 1) throw new Error("Modal minimal 1 koin");

  const session = await getOrCreateSession();
  if (session.activeGameId) {
    const active = getGame(session.activeGameId);
    if (active?.status === "playing") throw new Error("Selesaikan ronde yang sedang berjalan");
  }
  if (session.balance < bet) throw new Error("Saldo tidak cukup");

  session.balance = Math.round((session.balance - bet) * 100) / 100;
  session.nonce += 1;
  const serverSeed = generateSeed();
  const game: GameRecord = {
    id: generateSeed().slice(0, 20),
    sessionId: session.id,
    bet: Math.floor(bet),
    risk,
    currentStep: 0,
    status: "playing",
    serverSeed,
    serverSeedHash: hashSeed(serverSeed),
    clientSeed: session.clientSeed,
    nonce: session.nonce,
    crashStep: resolveCrashStep({
      serverSeed,
      clientSeed: session.clientSeed,
      nonce: session.nonce,
      risk,
    }),
    multipliers: buildMultipliers(risk),
  };

  session.activeGameId = game.id;
  saveGame(game);
  saveSession(session);
  return { session, game: toPublic(game) };
}

export async function moveGame(gameId: string) {
  const session = await getOrCreateSession();
  const game = getGame(gameId);
  if (!game || game.sessionId !== session.id) throw new Error("Game tidak ditemukan");
  if (game.status !== "playing") throw new Error("Ronde sudah selesai");

  const next = game.currentStep + 1;
  if (next > game.multipliers.length) throw new Error("Sudah di ujung jalan");

  if (next === game.crashStep) {
    game.currentStep = next;
    game.status = "crashed";
    session.activeGameId = null;
    session.history.unshift({
      id: game.id,
      bet: game.bet,
      risk: game.risk,
      result: "crash",
      step: next,
      payout: 0,
      multiplier: null,
      at: Date.now(),
    });
    session.history = session.history.slice(0, 30);
    saveGame(game);
    saveSession(session);
    return { session, game: toPublic(game, true) };
  }

  game.currentStep = next;
  saveGame(game);
  saveSession(session);
  return { session, game: toPublic(game) };
}

export async function cashoutGame(gameId: string) {
  const session = await getOrCreateSession();
  const game = getGame(gameId);
  if (!game || game.sessionId !== session.id) throw new Error("Game tidak ditemukan");
  if (game.status !== "playing") throw new Error("Ronde sudah selesai");
  if (game.currentStep < 1) throw new Error("Maju dulu sebelum cashout");

  const multiplier = game.multipliers[game.currentStep - 1];
  const payout = Math.round(game.bet * multiplier * 100) / 100;
  game.status = "cashed_out";
  session.balance = Math.round((session.balance + payout) * 100) / 100;
  session.activeGameId = null;
  session.history.unshift({
    id: game.id,
    bet: game.bet,
    risk: game.risk,
    result: "cashout",
    step: game.currentStep,
    payout,
    multiplier,
    at: Date.now(),
  });
  session.history = session.history.slice(0, 30);
  saveGame(game);
  saveSession(session);
  return { session, game: toPublic(game, true) };
}

export async function updateClientSeed(seed: string) {
  const session = await getOrCreateSession();
  if (session.activeGameId) {
    const active = getGame(session.activeGameId);
    if (active?.status === "playing") throw new Error("Tidak bisa ubah seed saat ronde berjalan");
  }
  const next = seed.trim().slice(0, 32);
  if (next.length < 4) throw new Error("Seed minimal 4 karakter");
  session.clientSeed = next;
  saveSession(session);
  return session;
}
