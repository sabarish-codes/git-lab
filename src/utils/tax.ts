export function taxAmount(total: number, ratePercent: number): number {
  return (total * ratePercent) / 100;
}

export function totalWithTax(total: number, ratePercent: number): number {
  return total + taxAmount(total, ratePercent);
}
