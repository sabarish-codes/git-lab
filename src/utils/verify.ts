import { signPayload } from "./webhook";

export function isValidSignature(body: string, signature: string, secret: string): boolean {
  return signPayload(body, secret) === signature;
}
