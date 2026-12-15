
import { Router } from "express";

import {
  getDashboard,
  getOverview,
  getCashFlow,
  getExpenseBreakdown,
  getRecentTransactions,
} from "./dashboard.controller.js";

const router = Router();

router.get("/", getDashboard);
router.get("/overview", getOverview);
router.get("/cash-flow", getCashFlow);
router.get("/expense-breakdown", getExpenseBreakdown);
router.get("/recent-transactions", getRecentTransactions);

export default router;
