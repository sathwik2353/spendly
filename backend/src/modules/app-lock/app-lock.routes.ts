
import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  unlockApp,
  lockApp,
  getLockStatus,
  changeAppLockPassword,
} from "./app-lock.controller.js";

import { requireAppUnlock } from "./app-lock.middleware.js";

const router = Router();

const unlockLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many unlock attempts. Try again later.",
  },
});

router.post("/unlock", unlockLimiter, unlockApp);
router.post("/lock", lockApp);
router.get("/status", getLockStatus);

router.post(
  "/change-password",
  requireAppUnlock,
  changeAppLockPassword,
);

export default router;
