export function clampLimit(limit: number): number {
  return Math.min(Math.max(limit, 1), 100);
}
