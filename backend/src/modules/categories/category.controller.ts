
import type { Request, Response, NextFunction } from "express";

import * as categoryService from "./category.service.js";

import {
  createCategorySchema,
  updateCategorySchema,
  categoryListQuerySchema,
} from "./category.validation.js";

type CategoryRequest = Request<
  { id: string },
  unknown,
  unknown,
  Record<string, unknown>
>;

function handleError(
  error: unknown,
  next: NextFunction,
): void {
  next(error);
}

export async function createCategory(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = createCategorySchema.parse(req.body);
    const category = await categoryService.createCategory(data);

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function getAllCategories(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const filters = categoryListQuerySchema.parse(req.query);
    const categories = await categoryService.getAllCategories(filters);

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function getCategoryById(
  req: CategoryRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const category = await categoryService.getCategoryById(
      req.params.id,
    );

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function updateCategory(
  req: CategoryRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = updateCategorySchema.parse(req.body);

    const category = await categoryService.updateCategory(
      req.params.id,
      data,
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function archiveCategory(
  req: CategoryRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const category = await categoryService.archiveCategory(
      req.params.id,
    );

    res.status(200).json({
      success: true,
      message: "Category archived successfully",
      data: category,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function restoreCategory(
  req: CategoryRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const category = await categoryService.restoreCategory(
      req.params.id,
    );

    res.status(200).json({
      success: true,
      message: "Category restored successfully",
      data: category,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function getCategoryStatistics(
  req: CategoryRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const statistics = await categoryService.getCategoryStatistics(
      req.params.id,
    );

    res.status(200).json({
      success: true,
      data: statistics,
    });
  } catch (error) {
    handleError(error, next);
  }
}

export async function getDefaultCategories(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const categories = await categoryService.getDefaultCategories();

    res.status(200).json({
      success: true,
      message: "Default categories initialized successfully",
      data: categories,
    });
  } catch (error) {
    handleError(error, next);
  }
}
