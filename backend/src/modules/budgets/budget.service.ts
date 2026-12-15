
import { Prisma, TransactionType } from "../../generated/prisma/client.js";
import { prisma } from "../../config/prisma.js";
import type {
  CreateBudgetInput,
  UpdateBudgetInput,
  BudgetListQuery,
} from "./budget.validation.js";

const budgetInclude = {
  category: {
    select: {
      id: true,
      name: true,
      color: true,
      icon: true,
    },
  },
};

async function calculateBudgetSpent(
  categoryId: string | null,
  startDate: Date,
  endDate: Date,
) {
  const result = await prisma.transaction.aggregate({
    where: {
      type: TransactionType.EXPENSE,
      occurredAt: {
        gte: startDate,
        lte: endDate,
      },
      ...(categoryId ? { categoryId } : {}),
    },
    _sum: {
      amount: true,
    },
  });

  return result._sum.amount ?? new Prisma.Decimal(0);
}

async function formatBudget(
  budget: Prisma.BudgetGetPayload<{
    include: typeof budgetInclude;
  }>,
) {
  const spent = await calculateBudgetSpent(
    budget.categoryId,
    budget.startDate,
    budget.endDate,
  );

  const remaining = budget.limit.minus(spent);

  const percentage = budget.limit.isZero()
    ? 0
    : Number(spent.div(budget.limit).mul(100).toFixed(2));

  return {
    ...budget,
    limit: budget.limit.toString(),
    spent: spent.toString(),
    remaining: remaining.toString(),
    percentage,
    isExceeded: spent.greaterThan(budget.limit),
  };
}

export async function createBudget(data: CreateBudgetInput) {
  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category || category.isArchived) {
      throw new Error("Category not found or archived.");
    }

    if (category.type !== TransactionType.EXPENSE) {
      throw new Error("Budgets can only use expense categories.");
    }
  }

  const budget = await prisma.budget.create({
    data: {
      name: data.name,
      categoryId: data.categoryId ?? null,
      limit: new Prisma.Decimal(data.limit),
      startDate: data.startDate,
      endDate: data.endDate,
    },
    include: budgetInclude,
  });

  return formatBudget(budget);
}

export async function getAllBudgets(filters: BudgetListQuery) {
  const { search, categoryId, page, limit } = filters;

  const where: Prisma.BudgetWhereInput = {
    ...(categoryId ? { categoryId } : {}),
    ...(search
      ? {
          name: {
            contains: search,
            mode: "insensitive",
          },
        }
      : {}),
  };

  const [budgets, total] = await prisma.$transaction([
    prisma.budget.findMany({
      where,
      include: budgetInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.budget.count({ where }),
  ]);

  const formattedBudgets = await Promise.all(
    budgets.map((budget) => formatBudget(budget)),
  );

  return {
    data: formattedBudgets,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getBudgetById(id: string) {
  const budget = await prisma.budget.findUnique({
    where: { id },
    include: budgetInclude,
  });

  if (!budget) {
    throw new Error("Budget not found.");
  }

  return formatBudget(budget);
}

export async function updateBudget(
  id: string,
  data: UpdateBudgetInput,
) {
  const existing = await prisma.budget.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Budget not found.");
  }

  const startDate = data.startDate ?? existing.startDate;
  const endDate = data.endDate ?? existing.endDate;

  if (endDate <= startDate) {
    throw new Error("End date must be after start date.");
  }

  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category || category.isArchived) {
      throw new Error("Category not found or archived.");
    }

    if (category.type !== TransactionType.EXPENSE) {
      throw new Error("Budgets can only use expense categories.");
    }
  }

  const budget = await prisma.budget.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.categoryId !== undefined && {
        categoryId: data.categoryId,
      }),
      ...(data.limit !== undefined && {
        limit: new Prisma.Decimal(data.limit),
      }),
      ...(data.startDate !== undefined && {
        startDate: data.startDate,
      }),
      ...(data.endDate !== undefined && {
        endDate: data.endDate,
      }),
    },
    include: budgetInclude,
  });

  return formatBudget(budget);
}

export async function deleteBudget(id: string) {
  const existing = await prisma.budget.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Budget not found.");
  }

  await prisma.budget.delete({
    where: { id },
  });

  return { message: "Budget deleted successfully." };
}

export async function getBudgetSummary() {
  const budgets = await prisma.budget.findMany({
    include: budgetInclude,
    orderBy: { createdAt: "desc" },
  });

  const formatted = await Promise.all(
    budgets.map((budget) => formatBudget(budget)),
  );

  const totalLimit = formatted.reduce(
    (sum, budget) => sum + Number(budget.limit),
    0,
  );

  const totalSpent = formatted.reduce(
    (sum, budget) => sum + Number(budget.spent),
    0,
  );

  return {
    totalBudgets: formatted.length,
    totalLimit: totalLimit.toFixed(2),
    totalSpent: totalSpent.toFixed(2),
    totalRemaining: (totalLimit - totalSpent).toFixed(2),
    exceededBudgets: formatted.filter((budget) => budget.isExceeded).length,
    budgets: formatted,
  };
}
