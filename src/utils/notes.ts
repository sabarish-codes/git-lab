export function noteText(orderId: number, note: string): string {
  return `#${orderId}: ${note}`;
}
