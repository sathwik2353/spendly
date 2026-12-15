
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../../utils/app-error.js";
import {
  createWalletSchema,
  updateWalletSchema,
  walletIdSchema,
} from "./wallet.validation.js";
import * as walletService from "./wallet.service.js";

export async function createWallet(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = createWalletSchema.parse(req.body);
    const wallet = await walletService.createWallet(data);

    res.status(201).json({
      success: true,
      message: "Wallet created successfully.",
      data: wallet,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllWallets(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const includeArchived = req.query.includeArchived === "true";
    const wallets = await walletService.getAllWallets(includeArchived);

    res.json({
      success: true,
      data: wallets,
    });
  } catch (error) {
    next(error);
  }
}

export async function getWalletById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = walletIdSchema.parse(req.params);
    const wallet = await walletService.getWalletById(id);

    if (!wallet) {
      throw new AppError("Wallet not found.", 404);
    }

    res.json({
      success: true,
      data: wallet,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateWallet(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = walletIdSchema.parse(req.params);
    const data = updateWalletSchema.parse(req.body);

    if (Object.keys(data).length === 0) {
      throw new AppError("Provide at least one field to update.", 400);
    }

    const wallet = await walletService.updateWallet(id, data);

    res.json({
      success: true,
      message: "Wallet updated successfully.",
      data: wallet,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteWallet(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = walletIdSchema.parse(req.params);
    await walletService.deleteWallet(id);

    res.json({
      success: true,
      message: "Wallet deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}

export async function archiveWallet(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = walletIdSchema.parse(req.params);
    const wallet = await walletService.setWalletArchived(id, true);

    res.json({
      success: true,
      message: "Wallet archived successfully.",
      data: wallet,
    });
  } catch (error) {
    next(error);
  }
}

export async function restoreWallet(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = walletIdSchema.parse(req.params);
    const wallet = await walletService.setWalletArchived(id, false);

    res.json({
      success: true,
      message: "Wallet restored successfully.",
      data: wallet,
    });
  } catch (error) {
    next(error);
  }
}

export async function getWalletTransactions(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = walletIdSchema.parse(req.params);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const result = await walletService.getWalletTransactions(
      id,
      page,
      limit,
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
