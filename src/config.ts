const parsedPort = Number(process.env.APP_PORT);

export const config = {
  port: Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 8080,
  currency: process.env.CURRENCY ?? "INR",
};
export const serviceName = "orders-api";
