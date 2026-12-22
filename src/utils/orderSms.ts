import { Order } from "../data/orders";

export function orderSmsText(order: Order): string {
  return `Order #${order.id} is ${order.status}`;
}
