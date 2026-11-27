import { Order } from "../data/orders";

export function revenue(list: Order[]): number {
  return list.filter((o) => o.status === "paid").reduce((sum, o) => sum + o.total, 0);
}

export function averagePaidOrder(list: Order[]): number {
  const paid = list.filter((o) => o.status === "paid");
  if (paid.length === 0) return 0;
  return paid.reduce((sum, o) => sum + o.total, 0) / paid.length;
}
