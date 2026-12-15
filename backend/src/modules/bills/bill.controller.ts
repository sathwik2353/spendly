
import type { Request, Response, NextFunction } from "express";

import * as billService from "./bill.service.js";

import {
  createBillSchema,
  updateBillSchema,
  billListQuerySchema,
} from "./bill.validation.js";

type BillRequest = Request<{ id: string }>;

export async function createBill(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = createBillSchema.parse(req.body);
    const bill = await billService.createBill(data);

    res.status(201).json({
      success: true,
      message: "Bill created successfully.",
      data: bill,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAllBills(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const filters = billListQuerySchema.parse(req.query);
    const result = await billService.getAllBills(filters);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBillById(
  req: BillRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const bill = await billService.getBillById(req.params.id);

    res.status(200).json({
      success: true,
      data: bill,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBill(
  req: BillRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = updateBillSchema.parse(req.body);
    const bill = await billService.updateBill(req.params.id, data);

    res.status(200).json({
      success: true,
      message: "Bill updated successfully.",
      data: bill,
    });
  } catch (error) {
    next(error);
  }
}

export async function markBillAsPaid(
  req: BillRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const bill = await billService.markBillAsPaid(req.params.id);

    res.status(200).json({
      success: true,
      message: "Bill marked as paid.",
      data: bill,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBill(
  req: BillRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await billService.deleteBill(req.params.id);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBillSummary(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const summary = await billService.getBillSummary();

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}
