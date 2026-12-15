
import { Router } from "express";

import {
  createBudget,
  getAllBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
  getBudgetSummary,
} from "./budget.controller.js";

const router = Router();

router.post("/", createBudget);
router.get("/", getAllBudgets);

router.get("/summary", getBudgetSummary);

router.get("/:id", getBudgetById);
router.patch("/:id", updateBudget);
router.delete("/:id", deleteBudget);

export default router;
