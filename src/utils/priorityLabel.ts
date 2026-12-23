import { Order } from "../data/orders";
import { isUrgent, priorityOf } from "./priority";

export function priorityLabel(order: Order): string {
  if (isUrgent(order)) return "URGENT";
  return priorityOf(order) === 1 ? "NORMAL" : "LOW";
}
