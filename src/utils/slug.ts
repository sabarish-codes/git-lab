import { MAX_NAME_LENGTH } from "./limits";

export function slugify(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").slice(0, MAX_NAME_LENGTH);
}
