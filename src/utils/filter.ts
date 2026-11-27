import { Order } from "../data/orders";

export function filterByStatus(list: Order[], status: Order["status"]): Order[] {
  return list.filter((o) => o.status === status);
}

export function filterByMinTotal(list: Order[], min: number): Order[] {
  return list.filter((o) => o.total >= min);
}
