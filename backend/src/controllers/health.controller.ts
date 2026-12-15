
import type { Request, Response, NextFunction } from "express";
import { getHealthStatus } from "../services/health.service.js";

export async function healthCheck(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const health = await getHealthStatus();

    res.status(health.status === "ok" ? 200 : 503).json({
      success: health.status === "ok",
      data: health,
    });
  } catch (error) {
    next(error);
  }
}
