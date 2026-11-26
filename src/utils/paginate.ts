export function paginate<T>(list: T[], page: number, size: number): T[] {
  const start = (page - 1) * size;
  return list.slice(start, start + size);
}
