
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import * as dashboardService from "./dashboard.service.js";
import { dashboardQuerySchema } from "./dashboard.validation.js";

export async function getDashboard(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = dashboardQuerySchema.parse(req.query);

    const data =
      await dashboardService.getCompleteDashboard(query);

    res.status(200).json({
      success: true,
      message: "Dashboard retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getOverview(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = dashboardQuerySchema.parse(req.query);

    const data =
      await dashboardService.getDashboardOverview(query);

    res.status(200).json({
      success: true,
      message: "Dashboard overview retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCashFlow(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data =
      await dashboardService.getCashFlowAnalytics();

    res.status(200).json({
      success: true,
      message: "Cash flow analytics retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getExpenseBreakdown(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = dashboardQuerySchema.parse(req.query);

    const data =
      await dashboardService.getExpenseBreakdown(query);

    res.status(200).json({
      success: true,
      message: "Expense breakdown retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getRecentTransactions(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const parsedLimit = Number(req.query.limit ?? 10);

    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > 50
    ) {
      res.status(400).json({
        success: false,
        message: "Limit must be an integer between 1 and 50.",
      });
      return;
    }

    const data =
      await dashboardService.getRecentTransactions(
        parsedLimit,
      );

    res.status(200).json({
      success: true,
      message: "Recent transactions retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
}
