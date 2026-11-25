import { randomUUID } from "node:crypto";
import { Request, Response, NextFunction } from "express";

export function requestId(_req: Request, res: Response, next: NextFunction) {
  res.setHeader("x-request-id", randomUUID());
  next();
}
