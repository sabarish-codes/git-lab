import { discountedTotal } from "./discount";

export function invoiceTotal(total: number, percent: number): number {
  return Math.round(discountedTotal(total, percent));
}
