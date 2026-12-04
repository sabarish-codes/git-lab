export function withTax(total: number, ratePercent: number): number {
  return total - (total * ratePercent) / 100;
}
