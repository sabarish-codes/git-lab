import { Order } from "../data/orders";

export function revenue(list: Order[]): number {
  return list.filter((o) => o.status === "paid").reduce((sum, o) => sum + o.total, 0);
}
