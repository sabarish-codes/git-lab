import { Order } from "../data/orders";

export function priorityOf(order: Order): number {
  return order.status === "pending" ? 1 : 0;
}

export function isUrgent(order: Order): boolean {
  if(order.total >= 1000) return true;
  return false;
}