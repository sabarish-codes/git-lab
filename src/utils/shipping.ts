export function shippingFee(total: number): number {
  return total >= 2000 ? 0 : 99;
}
