
import type { Request, Response, NextFunction } from "express";

import * as recurringService from "./recurring.service.js";

import {
  createRecurringSchema,
  updateRecurringSchema,
  recurringListQuerySchema,
} from "./recurring.validation.js";

type RecurringRequest = Request<{ id: string }>;

export async function createRecurring(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = createRecurringSchema.parse(req.body);
    const item = await recurringService.createRecurring(data);

    res.status(201).json({
      success: true,
      message: "Recurring schedule created.",
      data: item,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllRecurring(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const filters = recurringListQuerySchema.parse(req.query);
    const result = await recurringService.getAllRecurring(filters);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getRecurringById(
  req: RecurringRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const item = await recurringService.getRecurringById(req.params.id);

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateRecurring(
  req: RecurringRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = updateRecurringSchema.parse(req.body);
    const item = await recurringService.updateRecurring(req.params.id, data);

    res.status(200).json({
      success: true,
      message: "Recurring schedule updated.",
      data: item,
    });
  } catch (error) {
    next(error);
  }
}

export async function toggleRecurring(
  req: RecurringRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const item = await recurringService.toggleRecurring(req.params.id);

    res.status(200).json({
      success: true,
      message: "Recurring schedule status changed.",
      data: item,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteRecurring(
  req: RecurringRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await recurringService.deleteRecurring(req.params.id);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getRecurringSummary(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const summary = await recurringService.getRecurringSummary();

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}
