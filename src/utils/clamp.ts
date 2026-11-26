export function clampPageSize(size: number): number {
  return Math.min(Math.max(size, 1), 100);
}
