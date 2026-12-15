
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";

import walletRoutes from "./modules/wallets/wallet.routes.js";
import transactionRoutes from "./modules/transactions/transaction.routes.js";
import categoryRoutes from "./modules/categories/category.routes.js";
import goalRoutes from "./modules/goals/goal.routes.js";
import billRoutes from "./modules/bills/bill.routes.js";
import recurringRoutes from "./modules/recurring-transactions/recurring.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import appLockRoutes from "./modules/app-lock/app-lock.routes.js";

import { env } from "./config/env.js";
import { requireAppUnlock } from "./modules/app-lock/app-lock.middleware.js";

import healthRoutes from "./routes/health.routes.js";
import { notFoundHandler } from "./middleware/not-found.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.frontendUrls.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Cookie parser must run before routes.
app.use(cookieParser());

app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again later.",
    },
  }),
);

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Welcome to Spendly API.",
    version: "1.0.0",
  });
});

// Public routes
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/app-lock", appLockRoutes);

// Protected finance routes
app.use("/api/v1", requireAppUnlock);

app.use("/api/v1/wallets", walletRoutes);
app.use("/api/v1/transactions", transactionRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/goals", goalRoutes);
app.use("/api/v1/bills", billRoutes);
app.use("/api/v1/recurring-transactions", recurringRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
