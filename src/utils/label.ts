import { Order } from "../data/orders";

export function labelText(order: Order): string {
  return `#${order.id} ${order.customer}`;
}
