import { Order } from "../data/orders";

export function matchesQuery(order: Order, query: string): boolean {
  return order.customer.toLowerCase().includes(query.toLowerCase());
}
