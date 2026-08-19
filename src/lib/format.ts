export function formatKoin(amount: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(
    amount,
  );
}

export function clampBet(value: number, balance: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.min(Math.floor(value), Math.max(1, Math.floor(balance))));
}
