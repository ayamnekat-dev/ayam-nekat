import { createHash, createHmac, randomBytes } from "crypto";
import { RISK_CONFIG, type RiskLevel } from "./gameConfig";

export function generateSeed(): string {
  return randomBytes(32).toString("hex");
}

export function hashSeed(seed: string): string {
  return createHash("sha256").update(seed).digest("hex");
}

export function hmacHex(serverSeed: string, message: string): string {
  return createHmac("sha256", serverSeed).update(message).digest("hex");
}

function hexToUnit(hex: string): number {
  const slice = hex.slice(0, 13);
  return parseInt(slice, 16) / 0x1fffffffffffff;
}

export function resolveCrashStep(params: {
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  risk: RiskLevel;
}): number {
  const { lanes, survivalRate } = RISK_CONFIG[params.risk];
  const message = `${params.clientSeed}:${params.nonce}:${params.risk}`;
  const digest = hmacHex(params.serverSeed, message);

  for (let step = 1; step <= lanes; step++) {
    const unit = hexToUnit(hmacHex(params.serverSeed, `${message}:step:${step}:${digest}`));
    if (unit > survivalRate) return step;
  }
  return lanes + 1;
}

export function clientVerifyHash(serverSeed: string): string {
  return hashSeed(serverSeed);
}
