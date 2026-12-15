
import {
  Prisma,
  TransactionType,
} from "../../generated/prisma/client.js";

import { prisma } from "../../config/prisma.js";

import type {
  CreateTransactionInput,
  UpdateTransactionInput,
  TransactionListQuery,
} from "./transaction.validation.js";

const transactionInclude = {
  wallet: true,
  category: true,
  transferTo: true,
} satisfies Prisma.TransactionInclude;

async function validateWallet(
  id: string,
  label = "Wallet",
) {
  const wallet = await prisma.wallet.findUnique({
    where: { id },
  });

  if (!wallet) {
    throw new Error(`${label} not found`);
  }

  if (wallet.isArchived) {
    throw new Error(`${label} is archived`);
  }

  return wallet;
}

async function validateTransactionReferences(
  data: {
    walletId?: string;
    categoryId?: string | null;
    transferToId?: string | null;
    type?: TransactionType;
  },
) {
  if (data.walletId) {
    await validateWallet(data.walletId, "Source wallet");
  }

  if (data.transferToId) {
    await validateWallet(data.transferToId, "Destination wallet");
  }

  if (
    data.walletId &&
    data.transferToId &&
    data.walletId === data.transferToId
  ) {
    throw new Error("Source and destination wallets must be different");
  }

  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new Error("Category not found");
    }
  }
}

export async function createTransaction(
  data: CreateTransactionInput,
) {
  await validateTransactionReferences(data);

  if (
    data.type === TransactionType.TRANSFER &&
    !data.transferToId
  ) {
    throw new Error("Destination wallet is required for transfers");
  }

  if (
    data.type !== TransactionType.TRANSFER &&
    data.transferToId
  ) {
    throw new Error("Only transfers can have a destination wallet");
  }

  return prisma.transaction.create({
    data: {
      walletId: data.walletId,
      categoryId: data.categoryId ?? null,
      transferToId:
        data.type === TransactionType.TRANSFER
          ? data.transferToId!
          : null,

      type: data.type,
      amount: new Prisma.Decimal(data.amount),

      description: data.description,
      notes: data.notes ?? null,
      merchant: data.merchant ?? null,
      reference: data.reference ?? null,

      occurredAt: data.occurredAt
        ? new Date(data.occurredAt)
        : new Date(),
    },
    include: transactionInclude,
  });
}

export async function getAllTransactions(
  filters: TransactionListQuery,
) {
  const {
    page,
    limit,
    type,
    walletId,
    categoryId,
    search,
    startDate,
    endDate,
    sort,
  } = filters;

  const where: Prisma.TransactionWhereInput = {
    ...(type && { type }),
    ...(walletId && {
      OR: [
        { walletId },
        { transferToId: walletId },
      ],
    }),
    ...(categoryId && { categoryId }),
    ...(search && {
      OR: [
        { description: { contains: search, mode: "insensitive" } },
        { merchant: { contains: search, mode: "insensitive" } },
        { notes: { contains: search, mode: "insensitive" } },
        { reference: { contains: search, mode: "insensitive" } },
      ],
    }),
    ...((startDate || endDate) && {
      occurredAt: {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) }),
      },
    }),
  };

  // Combine wallet and search filters without overwriting OR.
  if (walletId && search) {
    where.AND = [
      {
        OR: [
          { walletId },
          { transferToId: walletId },
        ],
      },
      {
        OR: [
          { description: { contains: search, mode: "insensitive" } },
          { merchant: { contains: search, mode: "insensitive" } },
          { notes: { contains: search, mode: "insensitive" } },
          { reference: { contains: search, mode: "insensitive" } },
        ],
      },
    ];

    delete where.OR;
  }

  const orderBy: Prisma.TransactionOrderByWithRelationInput =
    sort === "oldest"
      ? { occurredAt: "asc" }
      : sort === "highest"
        ? { amount: "desc" }
        : sort === "lowest"
          ? { amount: "asc" }
          : { occurredAt: "desc" };

  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: transactionInclude,
      orderBy,
      skip,
      take: limit,
    }),

    prisma.transaction.count({ where }),
  ]);

  return {
    data: transactions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getTransactionById(id: string) {
  const transaction = await prisma.transaction.findUnique({
    where: { id },
    include: transactionInclude,
  });

  if (!transaction) {
    throw new Error("Transaction not found");
  }

  return transaction;
}

export async function updateTransaction(
  id: string,
  data: UpdateTransactionInput,
) {
  const existing = await getTransactionById(id);

  const nextType = data.type ?? existing.type;
  const nextWalletId = data.walletId ?? existing.walletId;

  const nextTransferToId =
    data.transferToId !== undefined
      ? data.transferToId
      : existing.transferToId;

  const nextCategoryId =
    data.categoryId !== undefined
      ? data.categoryId
      : existing.categoryId;

  if (nextType === TransactionType.TRANSFER) {
    if (!nextTransferToId) {
      throw new Error("Destination wallet is required for transfers");
    }

    if (nextCategoryId) {
      throw new Error("Transfers cannot have a category");
    }
  } else if (nextTransferToId) {
    throw new Error("Only transfers can have a destination wallet");
  }

  await validateTransactionReferences({
    walletId: nextWalletId,
    categoryId: nextType === TransactionType.TRANSFER
      ? null
      : nextCategoryId,
    transferToId: nextType === TransactionType.TRANSFER
      ? nextTransferToId
      : null,
  });

  return prisma.transaction.update({
    where: { id },
    data: {
      ...(data.walletId !== undefined && {
        walletId: data.walletId,
      }),
      ...(data.categoryId !== undefined && {
        categoryId: data.categoryId,
      }),
      ...(data.transferToId !== undefined && {
        transferToId: data.transferToId,
      }),
      ...(data.type !== undefined && {
        type: data.type,
      }),
      ...(data.amount !== undefined && {
        amount: new Prisma.Decimal(data.amount),
      }),
      ...(data.description !== undefined && {
        description: data.description,
      }),
      ...(data.notes !== undefined && {
        notes: data.notes,
      }),
      ...(data.merchant !== undefined && {
        merchant: data.merchant,
      }),
      ...(data.reference !== undefined && {
        reference: data.reference,
      }),
      ...(data.occurredAt !== undefined && {
        occurredAt: new Date(data.occurredAt),
      }),
    },
    include: transactionInclude,
  });
}

export async function deleteTransaction(id: string) {
  await getTransactionById(id);

  return prisma.transaction.delete({
    where: { id },
    include: transactionInclude,
  });
}

export async function getTransactionStatistics(
  startDate?: string,
  endDate?: string,
) {
  const where: Prisma.TransactionWhereInput = {
    ...(startDate || endDate
      ? {
          occurredAt: {
            ...(startDate && { gte: new Date(startDate) }),
            ...(endDate && { lte: new Date(endDate) }),
          },
        }
      : {}),
  };

  const [income, expenses, transfers, count] = await Promise.all([
    prisma.transaction.aggregate({
      where: { ...where, type: TransactionType.INCOME },
      _sum: { amount: true },
      _count: { _all: true },
    }),

    prisma.transaction.aggregate({
      where: { ...where, type: TransactionType.EXPENSE },
      _sum: { amount: true },
      _count: { _all: true },
    }),

    prisma.transaction.aggregate({
      where: { ...where, type: TransactionType.TRANSFER },
      _sum: { amount: true },
      _count: { _all: true },
    }),

    prisma.transaction.count({ where }),
  ]);

  const totalIncome = income._sum.amount ?? new Prisma.Decimal(0);
  const totalExpenses = expenses._sum.amount ?? new Prisma.Decimal(0);

  return {
    totalIncome: totalIncome.toString(),
    totalExpenses: totalExpenses.toString(),
    netIncome: totalIncome.minus(totalExpenses).toString(),
    totalTransfers: (transfers._sum.amount ?? new Prisma.Decimal(0)).toString(),
    incomeCount: income._count._all,
    expenseCount: expenses._count._all,
    transferCount: transfers._count._all,
    totalTransactions: count,
  };
}
