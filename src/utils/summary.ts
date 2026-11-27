import { Order } from "../data/orders";

export function revenue(list: Order[]): number {
  return list.reduce((sum, o) => sum + o.total, 0);
}
