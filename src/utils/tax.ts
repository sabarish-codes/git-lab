export function taxAmount(total: number, ratePercent: number): number {
  return (total * ratePercent) / 100;
}
