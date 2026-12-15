
import { Router } from "express";

import {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getTransactionStatistics,
} from "./transaction.controller.js";

const router = Router();

router.post("/", createTransaction);
router.get("/", getAllTransactions);

router.get("/statistics", getTransactionStatistics);

router.get("/:id", getTransactionById);
router.patch("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

export default router;
