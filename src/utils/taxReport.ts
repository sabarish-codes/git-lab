import { totalWithTax } from "./tax";

export function taxReport(totals: number[], ratePercent: number): number[] {
  return totals.map((t) => totalWithTax(t, ratePercent));
}
