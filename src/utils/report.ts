import { Order } from "../data/orders";
import { sortByTotal } from "./search";

export function cheapestOrder(list: Order[]): Order | undefined {
  return sortByTotal(list, "asc")[0];
}
