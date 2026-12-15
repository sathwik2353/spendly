
import {
  Prisma,
  TransactionType,
  RecurrenceFrequency,
} from "../../generated/prisma/client.js";

import { prisma } from "../../config/prisma.js";

import type {
  CreateRecurringInput,
  UpdateRecurringInput,
  RecurringListQuery,
} from "./recurring.validation.js";

function addFrequency(date: Date, frequency: RecurrenceFrequency): Date {
  const next = new Date(date);

  switch (frequency) {
    case RecurrenceFrequency.DAILY:
      next.setDate(next.getDate() + 1);
      break;
    case RecurrenceFrequency.WEEKLY:
      next.setDate(next.getDate() + 7);
      break;
    case RecurrenceFrequency.MONTHLY:
      next.setMonth(next.getMonth() + 1);
      break;
    case RecurrenceFrequency.YEARLY:
      next.setFullYear(next.getFullYear() + 1);
      break;
  }

  return next;
}

function formatRecurring(item: {
  id: string;
  name: string;
  amount: Prisma.Decimal;
  type: TransactionType;
  frequency: RecurrenceFrequency;
  nextDate: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...item,
    amount: item.amount.toString(),
    isDue: item.isActive && item.nextDate <= new Date(),
  };
}

export async function createRecurring(data: CreateRecurringInput) {
  const item = await prisma.recurringTransaction.create({
    data: {
      name: data.name,
      amount: new Prisma.Decimal(data.amount),
      type: data.type as TransactionType,
      frequency: data.frequency as RecurrenceFrequency,
      nextDate: data.nextDate,
    },
  });

  return formatRecurring(item);
}

export async function getAllRecurring(filters: RecurringListQuery) {
  const { type, frequency, isActive, search, page, limit } = filters;

  const where: Prisma.RecurringTransactionWhereInput = {
    ...(type ? { type: type as TransactionType } : {}),
    ...(frequency
      ? { frequency: frequency as RecurrenceFrequency }
      : {}),
    ...(isActive !== undefined
      ? { isActive: isActive === "true" }
      : {}),
    ...(search
      ? {
          name: {
            contains: search,
            mode: "insensitive",
          },
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.recurringTransaction.findMany({
      where,
      orderBy: { nextDate: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.recurringTransaction.count({ where }),
  ]);

  return {
    data: items.map(formatRecurring),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getRecurringById(id: string) {
  const item = await prisma.recurringTransaction.findUnique({
    where: { id },
  });

  if (!item) {
    throw new Error("Recurring transaction not found.");
  }

  return formatRecurring(item);
}

export async function updateRecurring(
  id: string,
  data: UpdateRecurringInput,
) {
  const existing = await prisma.recurringTransaction.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Recurring transaction not found.");
  }

  const item = await prisma.recurringTransaction.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.amount !== undefined && {
        amount: new Prisma.Decimal(data.amount),
      }),
      ...(data.type !== undefined && {
        type: data.type as TransactionType,
      }),
      ...(data.frequency !== undefined && {
        frequency: data.frequency as RecurrenceFrequency,
      }),
      ...(data.nextDate !== undefined && {
        nextDate: data.nextDate,
      }),
      ...(data.isActive !== undefined && {
        isActive: data.isActive,
      }),
    },
  });

  return formatRecurring(item);
}

export async function processDueRecurringTransactions() {
  const now = new Date();

  const dueItems = await prisma.recurringTransaction.findMany({
    where: {
      isActive: true,
      nextDate: { lte: now },
    },
    orderBy: { nextDate: "asc" },
  });

  let processed = 0;

  for (const item of dueItems) {
    await prisma.$transaction(async (tx) => {
      const current = await tx.recurringTransaction.findUnique({
        where: { id: item.id },
      });

      if (!current || !current.isActive || current.nextDate > now) {
        return;
      }

      await tx.recurringTransaction.update({
        where: { id: current.id },
        data: {
          nextDate: addFrequency(current.nextDate, current.frequency),
        },
      });

      processed++;
    });
  }

  return {
    processed,
    message: "Due recurring schedules advanced successfully.",
  };
}

export async function toggleRecurring(id: string) {
  const existing = await prisma.recurringTransaction.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Recurring transaction not found.");
  }

  const item = await prisma.recurringTransaction.update({
    where: { id },
    data: {
      isActive: !existing.isActive,
    },
  });

  return formatRecurring(item);
}

export async function deleteRecurring(id: string) {
  const existing = await prisma.recurringTransaction.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Recurring transaction not found.");
  }

  await prisma.recurringTransaction.delete({
    where: { id },
  });

  return { message: "Recurring transaction deleted successfully." };
}

export async function getRecurringSummary() {
  const items = await prisma.recurringTransaction.findMany();

  const active = items.filter((item) => item.isActive);
  const due = active.filter((item) => item.nextDate <= new Date());

  return {
    total: items.length,
    active: active.length,
    paused: items.length - active.length,
    due: due.length,
    monthlyIncome: active
      .filter((item) => item.type === TransactionType.INCOME)
      .reduce((sum, item) => {
        const amount = Number(item.amount.toString());
        return sum + (
          item.frequency === RecurrenceFrequency.MONTHLY
            ? amount
            : item.frequency === RecurrenceFrequency.WEEKLY
              ? amount * 4.345
              : item.frequency === RecurrenceFrequency.DAILY
                ? amount * 30.4375
                : amount / 12
        );
      }, 0)
      .toFixed(2),
    monthlyExpenses: active
      .filter((item) => item.type === TransactionType.EXPENSE)
      .reduce((sum, item) => {
        const amount = Number(item.amount.toString());
        return sum + (
          item.frequency === RecurrenceFrequency.MONTHLY
            ? amount
            : item.frequency === RecurrenceFrequency.WEEKLY
              ? amount * 4.345
              : item.frequency === RecurrenceFrequency.DAILY
                ? amount * 30.4375
                : amount / 12
        );
      }, 0)
      .toFixed(2),
  };
}

