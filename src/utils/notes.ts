export function noteText(orderId: number, note: string): string {
  return `#${orderId}: ${note}`;
}

export function noteLines(orderId: number, notes: string[]): string[] {
  return notes.map((n) => noteText(orderId, n));
}
