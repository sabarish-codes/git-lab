export const config = {
  port: Number(process.env.APP_PORT ?? 8080),
  currency: process.env.CURRENCY ?? "INR",
};
export const serviceName = "orders-api";
