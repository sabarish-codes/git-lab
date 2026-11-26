import { Order } from "../data/orders";

export function matchesQuery(order: Order, query: string): boolean {
  return order.customer.toLowerCase().includes(query.toLowerCase());
}

export function sortByTotal(list: Order[], direction: "asc" | "desc" = "desc"): Order[] {
  const sign = direction === "asc" ? 1 : -1;
  return [...list].sort((a, b) => sign * (a.total - b.total));
}

export function topOrders(list: Order[], count: number): Order[] {
  return sortByTotal(list).slice(0, count);
}
