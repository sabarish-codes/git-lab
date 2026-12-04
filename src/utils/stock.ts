export type StockStatus = "out" | "low" | "ok";

export function stockStatus(count: number): StockStatus {
  if (count <= 0) return "out";
  return count < 10 ? "low" : "ok";
}
