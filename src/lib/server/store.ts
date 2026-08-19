import { cookies } from "next/headers";
import type { HistoryItem, RoundStatus } from "../apiTypes";
import { generateSeed } from "../provablyFair";
import type { RiskLevel } from "../gameConfig";

const SESSION_COOKIE = "an_session";
const INITIAL = Number(process.env.INITIAL_BALANCE ?? 10000);

export type GameRecord = {
  id: string;
  sessionId: string;
  bet: number;
  risk: RiskLevel;
  currentStep: number;
  status: Exclude<RoundStatus, "idle">;
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  crashStep: number;
  multipliers: number[];
};

export type SessionState = {
  id: string;
  balance: number;
  clientSeed: string;
  nonce: number;
  history: HistoryItem[];
  activeGameId: string | null;
};

type Memory = {
  sessions: Map<string, SessionState>;
  games: Map<string, GameRecord>;
};

const globalStore = globalThis as typeof globalThis & { __ayamStore?: Memory };

function memory(): Memory {
  if (!globalStore.__ayamStore) {
    globalStore.__ayamStore = { sessions: new Map(), games: new Map() };
  }
  return globalStore.__ayamStore;
}

export async function getOrCreateSession(): Promise<SessionState> {
  const jar = await cookies();
  let id = jar.get(SESSION_COOKIE)?.value;
  const store = memory();

  if (!id || !store.sessions.has(id)) {
    id = generateSeed().slice(0, 24);
    store.sessions.set(id, {
      id,
      balance: INITIAL,
      clientSeed: generateSeed().slice(0, 16),
      nonce: 0,
      history: [],
      activeGameId: null,
    });
    jar.set(SESSION_COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/" });
  }

  return store.sessions.get(id)!;
}

export function getGame(id: string) {
  return memory().games.get(id);
}

export function saveGame(game: GameRecord) {
  memory().games.set(game.id, game);
}

export function saveSession(session: SessionState) {
  memory().sessions.set(session.id, session);
}
