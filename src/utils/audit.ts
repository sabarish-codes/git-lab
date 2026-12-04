export function auditStamp(user: string, at: Date): string {
  return `${user}@${at.toISOString()}`;
}
