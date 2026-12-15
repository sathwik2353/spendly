
import { Router } from "express";

import {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  archiveCategory,
  restoreCategory,
  getCategoryStatistics,
  getDefaultCategories,
} from "./category.controller.js";

const router = Router();

router.post("/", createCategory);
router.get("/", getAllCategories);

router.post("/initialize-defaults", getDefaultCategories);

router.get("/:id/statistics", getCategoryStatistics);
router.patch("/:id/restore", restoreCategory);
router.get("/:id", getCategoryById);
router.patch("/:id", updateCategory);
router.delete("/:id", archiveCategory);

export default router;
