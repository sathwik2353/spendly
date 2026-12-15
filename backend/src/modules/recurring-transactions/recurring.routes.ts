
import { Router } from "express";

import {
  createRecurring,
  getAllRecurring,
  getRecurringById,
  updateRecurring,
  toggleRecurring,
  deleteRecurring,
  getRecurringSummary,
} from "./recurring.controller.js";

const router = Router();

router.post("/", createRecurring);
router.get("/", getAllRecurring);
router.get("/summary", getRecurringSummary);
router.patch("/:id/toggle", toggleRecurring);
router.get("/:id", getRecurringById);
router.patch("/:id", updateRecurring);
router.delete("/:id", deleteRecurring);

export default router;
