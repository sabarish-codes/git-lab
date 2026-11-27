import { Order } from "../data/orders";

export function totalRevenue(list: Order[]): number {
  return list.reduce((sum, o) => sum + o.total, 0);
}
