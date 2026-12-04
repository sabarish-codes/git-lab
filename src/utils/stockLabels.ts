import { StockStatus } from "./stock";

export function stockLabel(status: StockStatus): string {
  return { out: "Out of stock", low: "Low stock", ok: "In stock" }[status];
}
