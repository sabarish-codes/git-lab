export function discountedTotal(total: number, percent: number): number {
  const safePercent = Math.min(Math.max(percent, 0), 100);
  return total - (total * safePercent) / 100;
}
