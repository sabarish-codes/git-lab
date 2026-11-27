import { Order } from "../data/orders";
import { filterByMinTotal, filterByStatus } from "./filter";

export function countByStatus(list: Order[], status: Order["status"]): number {
  return filterByStatus(list, status).length;
}

export function bigOrderCount(list: Order[], min: number): number {
  return filterByMinTotal(list, min).length;
}
