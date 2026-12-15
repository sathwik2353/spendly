
import type { RequestHandler } from "express";

import {
  COOKIE_NAME,
  verifySession,
  getClearCookieOptions,
} from "./app-lock.service.js";

export const requireAppUnlock: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (typeof token !== "string" || !token) {
      res.status(401).json({
        success: false,
        code: "APP_LOCKED",
        message: "Unlock Spendly to continue.",
      });
      return;
    }

    const valid = await verifySession(token);

    if (!valid) {
      res.clearCookie(
        COOKIE_NAME,
        getClearCookieOptions(),
      );

      res.status(401).json({
        success: false,
        code: "INVALID_SESSION",
        message: "Your session is invalid or expired. Unlock Spendly again.",
      });
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
};
