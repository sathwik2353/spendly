
import { Router } from "express";
import {
  createWallet,
  getAllWallets,
  getWalletById,
  updateWallet,
  deleteWallet,
  archiveWallet,
  restoreWallet,
  getWalletTransactions,
} from "./wallet.controller.js";

const router = Router();

router.post("/", createWallet);
router.get("/", getAllWallets);

router.get("/:id", getWalletById);
router.patch("/:id", updateWallet);
router.delete("/:id", deleteWallet);

router.patch("/:id/archive", archiveWallet);
router.patch("/:id/restore", restoreWallet);

router.get("/:id/transactions", getWalletTransactions);

export default router;
