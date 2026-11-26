import { Order } from "../data/orders";

export function matchesQuery(order: Order, query: string): boolean {
  return order.customer.toLowerCase().includes(query.toLowerCase());
}

export function sortByTotal(list: Order[], direction: "asc" | "desc" = "desc"): Order[] {
  const isAscending = direction === "asc";
  return [...list].sort(compareByTotal(isAscending));
}

export function topOrders(list: Order[], count: number): Order[] {
  return sortByTotal(list).slice(0, count);
}

function compareByTotal(isAscending: boolean){
  return isAscending
        ? (a: Order, b: Order) => a.total - b.total || a.id - b.id
        : (a: Order, b: Order) => b.total - a.total || a.id - b.id;
}

export function sortByCustomer(list: Order[]): Order[] {
  return [...list].sort((a, b) => a.customer.localeCompare(b.customer));
}

