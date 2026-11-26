import { Order } from "../data/orders";

export function matchesQuery(order: Order, query: string): boolean {
  return order.customer.toLowerCase().includes(query.toLowerCase());
}

export function sortByTotal(list: Order[]): Order[] {
  return [...list].sort((a, b) => b.total - a.total);
}
