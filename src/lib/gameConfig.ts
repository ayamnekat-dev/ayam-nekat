export const RISK_LEVELS = ["easy", "medium", "hard", "nekat"] as const;
export type RiskLevel = (typeof RISK_LEVELS)[number];

export const RISK_LABELS: Record<RiskLevel, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  nekat: "Nekat Parah",
};

export type RiskConfig = {
  lanes: number;
  survivalRate: number;
  houseEdge: number;
};

export const RISK_CONFIG: Record<RiskLevel, RiskConfig> = {
  easy: { lanes: 15, survivalRate: 0.93, houseEdge: 0.03 },
  medium: { lanes: 15, survivalRate: 0.88, houseEdge: 0.04 },
  hard: { lanes: 15, survivalRate: 0.8, houseEdge: 0.05 },
  nekat: { lanes: 15, survivalRate: 0.7, houseEdge: 0.06 },
};

export function buildMultipliers(risk: RiskLevel): number[] {
  const { lanes, survivalRate, houseEdge } = RISK_CONFIG[risk];
  const list: number[] = [];
  for (let i = 1; i <= lanes; i++) {
    const fair = 1 / Math.pow(survivalRate, i);
    list.push(Math.round(fair * (1 - houseEdge) * 100) / 100);
  }
  return list;
}

export function formatMultiplier(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}x` : `${rounded}x`;
}
