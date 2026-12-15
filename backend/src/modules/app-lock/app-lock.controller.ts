
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import * as appLockService from "./app-lock.service.js";
import {
  unlockSchema,
  changePasswordSchema,
} from "./app-lock.validation.js";

export async function unlockApp(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { password } = unlockSchema.parse(req.body);

    const valid = await appLockService.verifyPassword(password);

    if (!valid) {
      res.status(401).json({
        success: false,
        message: "Incorrect app-lock password.",
      });
      return;
    }

    const token = await appLockService.createSession();

    res.cookie(
      appLockService.COOKIE_NAME,
      token,
      appLockService.getCookieOptions(),
    );

    res.status(200).json({
      success: true,
      message: "Spendly unlocked successfully.",
      data: {
        unlocked: true,
        expiresIn: appLockService.SESSION_DURATION_SECONDS,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function lockApp(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[appLockService.COOKIE_NAME];

    if (typeof token === "string") {
      await appLockService.revokeSession(token);
    }

    res.clearCookie(
      appLockService.COOKIE_NAME,
      appLockService.getClearCookieOptions(),
    );

    res.status(200).json({
      success: true,
      message: "Spendly locked successfully.",
      data: { unlocked: false },
    });
  } catch (error) {
    next(error);
  }
}

export async function getLockStatus(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const token = req.cookies?.[appLockService.COOKIE_NAME];

    const unlocked =
      typeof token === "string" &&
      await appLockService.verifySession(token);

    if (!unlocked && typeof token === "string") {
      res.clearCookie(
        appLockService.COOKIE_NAME,
        appLockService.getClearCookieOptions(),
      );
    }

    res.status(200).json({
      success: true,
      data: { unlocked },
    });
  } catch (error) {
    next(error);
  }
}

export async function changeAppLockPassword(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = changePasswordSchema.parse(req.body);

    const changed = await appLockService.changePassword(
      input.currentPassword,
      input.newPassword,
    );

    if (!changed) {
      res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
      return;
    }

    res.clearCookie(
      appLockService.COOKIE_NAME,
      appLockService.getClearCookieOptions(),
    );

    res.status(200).json({
      success: true,
      message: "Password changed. Unlock Spendly again.",
      data: {
        passwordChanged: true,
        unlocked: false,
      },
    });
  } catch (error) {
    next(error);
  }
}
