export function discountedTotal(total: number, percent: number): number {
  const safePercent = Math.min(Math.max(percent, 0), 100);
  return total - (total * safePercent) / 100;
}

export function bulkDiscount(totals: number[], percent: number): number[] {
  return totals.map((t) => discountedTotal(t, percent));
}
