import { Order } from "../data/orders";

export function priorityOf(order: Order): number {
  if (order.total >= 1000) return 2;
  return order.status === "pending" ? 1 : 0;
}
