
import { Prisma, BillStatus } from "../../generated/prisma/client.js";
import { prisma } from "../../config/prisma.js";

import type {
  CreateBillInput,
  UpdateBillInput,
  BillListQuery,
} from "./bill.validation.js";

async function refreshOverdueBills() {
  await prisma.bill.updateMany({
    where: {
      status: BillStatus.PENDING,
      dueDate: { lt: new Date() },
    },
    data: {
      status: BillStatus.OVERDUE,
    },
  });
}

function formatBill(bill: {
  id: string;
  name: string;
  amount: Prisma.Decimal;
  dueDate: Date;
  status: BillStatus;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(bill.dueDate);
  due.setHours(0, 0, 0, 0);

  return {
    ...bill,
    amount: bill.amount.toString(),
    daysUntilDue: Math.ceil(
      (due.getTime() - today.getTime()) / 86400000,
    ),
    isOverdue:
      bill.status === BillStatus.OVERDUE ||
      (bill.status === BillStatus.PENDING && due < today),
  };
}

export async function createBill(data: CreateBillInput) {
  const status =
    data.dueDate < new Date()
      ? BillStatus.OVERDUE
      : BillStatus.PENDING;

  const bill = await prisma.bill.create({
    data: {
      name: data.name,
      amount: new Prisma.Decimal(data.amount),
      dueDate: data.dueDate,
      notes: data.notes ?? null,
      status,
    },
  });

  return formatBill(bill);
}

export async function getAllBills(filters: BillListQuery) {
  await refreshOverdueBills();

  const { status, search, startDate, endDate, page, limit } = filters;

  const where: Prisma.BillWhereInput = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          name: {
            contains: search,
            mode: "insensitive",
          },
        }
      : {}),
    ...(startDate || endDate
      ? {
          dueDate: {
            ...(startDate && { gte: startDate }),
            ...(endDate && { lte: endDate }),
          },
        }
      : {}),
  };

  const [bills, total] = await prisma.$transaction([
    prisma.bill.findMany({
      where,
      orderBy: { dueDate: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.bill.count({ where }),
  ]);

  return {
    data: bills.map(formatBill),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getBillById(id: string) {
  await refreshOverdueBills();

  const bill = await prisma.bill.findUnique({
    where: { id },
  });

  if (!bill) {
    throw new Error("Bill not found.");
  }

  return formatBill(bill);
}

export async function updateBill(
  id: string,
  data: UpdateBillInput,
) {
  const existing = await prisma.bill.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Bill not found.");
  }

  let status = data.status ?? existing.status;
  const dueDate = data.dueDate ?? existing.dueDate;

  if (
    status !== BillStatus.PAID &&
    dueDate < new Date()
  ) {
    status = BillStatus.OVERDUE;
  }

  if (
    status === BillStatus.OVERDUE &&
    dueDate >= new Date()
  ) {
    status = BillStatus.PENDING;
  }

  const bill = await prisma.bill.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.amount !== undefined && {
        amount: new Prisma.Decimal(data.amount),
      }),
      ...(data.dueDate !== undefined && {
        dueDate: data.dueDate,
      }),
      ...(data.notes !== undefined && {
        notes: data.notes,
      }),
      status,
    },
  });

  return formatBill(bill);
}

export async function markBillAsPaid(id: string) {
  const existing = await prisma.bill.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Bill not found.");
  }

  const bill = await prisma.bill.update({
    where: { id },
    data: { status: BillStatus.PAID },
  });

  return formatBill(bill);
}

export async function deleteBill(id: string) {
  const existing = await prisma.bill.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Bill not found.");
  }

  await prisma.bill.delete({
    where: { id },
  });

  return { message: "Bill deleted successfully." };
}

export async function getBillSummary() {
  await refreshOverdueBills();

  const bills = await prisma.bill.findMany();

  const totalAmount = bills.reduce(
    (sum, bill) => sum + Number(bill.amount.toString()),
    0,
  );

  const pending = bills.filter(
    (bill) => bill.status === BillStatus.PENDING,
  );

  const overdue = bills.filter(
    (bill) => bill.status === BillStatus.OVERDUE,
  );

  const paid = bills.filter(
    (bill) => bill.status === BillStatus.PAID,
  );

  const sumAmount = (items: typeof bills) =>
    items.reduce(
      (sum, bill) => sum + Number(bill.amount.toString()),
      0,
    );

  return {
    totalBills: bills.length,
    totalAmount: totalAmount.toFixed(2),
    pendingCount: pending.length,
    pendingAmount: sumAmount(pending).toFixed(2),
    overdueCount: overdue.length,
    overdueAmount: sumAmount(overdue).toFixed(2),
    paidCount: paid.length,
    paidAmount: sumAmount(paid).toFixed(2),
  };
}
