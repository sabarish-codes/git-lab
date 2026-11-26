import { config } from "../config";

export function formatTotal(total: number): string {
  return `${config.currency} ${total.toFixed(2)}`;
}
