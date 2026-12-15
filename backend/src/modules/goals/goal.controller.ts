
import type { Request, Response, NextFunction } from "express";

import * as goalService from "./goal.service.js";

import {
  createGoalSchema,
  updateGoalSchema,
  goalContributionSchema,
  goalListQuerySchema,
} from "./goal.validation.js";

type GoalRequest = Request<{ id: string }>;

export async function createGoal(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = createGoalSchema.parse(req.body);
    const goal = await goalService.createGoal(data);

    res.status(201).json({
      success: true,
      message: "Goal created successfully.",
      data: goal,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllGoals(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const filters = goalListQuerySchema.parse(req.query);
    const result = await goalService.getAllGoals(filters);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getGoalById(
  req: GoalRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const goal = await goalService.getGoalById(req.params.id);

    res.status(200).json({
      success: true,
      data: goal,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateGoal(
  req: GoalRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = updateGoalSchema.parse(req.body);
    const goal = await goalService.updateGoal(req.params.id, data);

    res.status(200).json({
      success: true,
      message: "Goal updated successfully.",
      data: goal,
    });
  } catch (error) {
    next(error);
  }
}

export async function addGoalContribution(
  req: GoalRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = goalContributionSchema.parse(req.body);
    const goal = await goalService.addGoalContribution(
      req.params.id,
      data,
    );

    res.status(200).json({
      success: true,
      message: "Contribution added successfully.",
      data: goal,
    });
  } catch (error) {
    next(error);
  }
}

export async function withdrawGoalContribution(
  req: GoalRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = goalContributionSchema.parse(req.body);
    const goal = await goalService.withdrawGoalContribution(
      req.params.id,
      data,
    );

    res.status(200).json({
      success: true,
      message: "Contribution withdrawn successfully.",
      data: goal,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteGoal(
  req: GoalRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await goalService.deleteGoal(req.params.id);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getGoalSummary(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const summary = await goalService.getGoalSummary();

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}
