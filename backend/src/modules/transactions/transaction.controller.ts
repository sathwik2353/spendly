
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionListQuerySchema,
} from "./transaction.validation.js";

import * as transactionService from "./transaction.service.js";

type TransactionParams = {
  id: string;
};

export async function createTransaction(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = createTransactionSchema.parse(req.body);

    const transaction =
      await transactionService.createTransaction(data);

    res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllTransactions(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const filters = transactionListQuerySchema.parse(req.query);

    const result =
      await transactionService.getAllTransactions(filters);

    res.status(200).json({
      success: true,
      message: "Transactions retrieved successfully",
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getTransactionById(
  req: Request<TransactionParams>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const transaction =
      await transactionService.getTransactionById(req.params.id);

    res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTransaction(
  req: Request<TransactionParams>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = updateTransactionSchema.parse(req.body);

    const transaction =
      await transactionService.updateTransaction(
        req.params.id,
        data,
      );

    res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTransaction(
  req: Request<TransactionParams>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await transactionService.deleteTransaction(req.params.id);

    res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function getTransactionStatistics(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const startDate =
      typeof req.query.startDate === "string"
        ? req.query.startDate
        : undefined;

    const endDate =
      typeof req.query.endDate === "string"
        ? req.query.endDate
        : undefined;

    const statistics =
      await transactionService.getTransactionStatistics(
        startDate,
        endDate,
      );

    res.status(200).json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    next(error);
  }
}
