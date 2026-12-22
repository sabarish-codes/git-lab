export function smsHeaders(): Record<string, string> {
  const key = process.env.SMS_API_KEY;
  if (!key) throw new Error("SMS_API_KEY is not set");
  return { Authorization: `Bearer ${key}` };
}
