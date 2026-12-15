
import { Router } from "express";

import {
  createGoal,
  getAllGoals,
  getGoalById,
  updateGoal,
  addGoalContribution,
  withdrawGoalContribution,
  deleteGoal,
  getGoalSummary,
} from "./goal.controller.js";

const router = Router();

router.post("/", createGoal);
router.get("/", getAllGoals);

router.get("/summary", getGoalSummary);

router.post("/:id/contributions", addGoalContribution);
router.post("/:id/withdrawals", withdrawGoalContribution);

router.get("/:id", getGoalById);
router.patch("/:id", updateGoal);
router.delete("/:id", deleteGoal);

export default router;
