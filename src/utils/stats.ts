import { Order } from "../data/orders";
import { filterByStatus } from "./filter";

export function countByStatus(list: Order[], status: Order["status"]): number {
  return filterByStatus(list, status).length;
}
