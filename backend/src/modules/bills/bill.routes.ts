
import { Router } from "express";

import {
  createBill,
  getAllBills,
  getBillById,
  updateBill,
  markBillAsPaid,
  deleteBill,
  getBillSummary,
} from "./bill.controller.js";

const router = Router();

router.post("/", createBill);
router.get("/", getAllBills);

router.get("/summary", getBillSummary);

router.patch("/:id/pay", markBillAsPaid);
router.get("/:id", getBillById);
router.patch("/:id", updateBill);
router.delete("/:id", deleteBill);

export default router;
