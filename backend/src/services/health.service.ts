
import { prisma } from "../config/prisma.js";

export interface HealthStatus {
  status: "ok" | "error";
  service: string;
  database: "connected" | "disconnected";
  timestamp: string;
  uptime: number;
}

export async function getHealthStatus(): Promise<HealthStatus> {
  let database: HealthStatus["database"] = "connected";

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = "disconnected";
  }

  return {
    status: database === "connected" ? "ok" : "error",
    service: "Spendly API",
    database,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };
}
