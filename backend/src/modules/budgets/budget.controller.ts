
import type { Request, Response, NextFunction } from "express";

import * as budgetService from "./budget.service.js";

import {
  createBudgetSchema,
  updateBudgetSchema,
  budgetListQuerySchema,
} from "./budget.validation.js";

type BudgetRequest = Request<{ id: string }>;

export async function createBudget(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = createBudgetSchema.parse(req.body);
    const budget = await budgetService.createBudget(data);

    res.status(201).json({
      success: true,
      message: "Budget created successfully.",
      data: budget,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllBudgets(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const filters = budgetListQuerySchema.parse(req.query);
    const result = await budgetService.getAllBudgets(filters);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBudgetById(
  req: BudgetRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const budget = await budgetService.getBudgetById(req.params.id);

    res.status(200).json({
      success: true,
      data: budget,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBudget(
  req: BudgetRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = updateBudgetSchema.parse(req.body);

    const budget = await budgetService.updateBudget(
      req.params.id,
      data,
    );

    res.status(200).json({
      success: true,
      message: "Budget updated successfully.",
      data: budget,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBudget(
  req: BudgetRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await budgetService.deleteBudget(req.params.id);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBudgetSummary(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const summary = await budgetService.getBudgetSummary();

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}
