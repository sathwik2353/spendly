
import { Prisma, TransactionType } from "../../generated/prisma/client.js";
import { prisma } from "../../config/prisma.js";

import type {
  CreateCategoryInput,
  UpdateCategoryInput,
  CategoryListQuery,
} from "./category.validation.js";

// --------------------------------------------------
// CREATE CATEGORY
// --------------------------------------------------

export async function createCategory(data: CreateCategoryInput) {
  const existingCategory = await prisma.category.findFirst({
    where: {
      name: {
        equals: data.name,
        mode: "insensitive",
      },
      type: data.type,
    },
  });

  if (existingCategory) {
    throw new Error("A category with this name and type already exists.");
  }

  return prisma.category.create({
    data: {
      name: data.name,
      type: data.type,
      color: data.color ?? null,
      icon: data.icon ?? null,
    },
  });
}

// --------------------------------------------------
// GET ALL CATEGORIES
// --------------------------------------------------

export async function getAllCategories(filters: CategoryListQuery) {
  const where: Prisma.CategoryWhereInput = {
    ...(filters.type && {
      type: filters.type as TransactionType,
    }),

    ...(filters.includeArchived === "false" && {
      isArchived: false,
    }),

    ...(filters.search && {
      name: {
        contains: filters.search,
        mode: "insensitive",
      },
    }),
  };

  return prisma.category.findMany({
    where,
    orderBy: [
      { type: "asc" },
      { name: "asc" },
    ],
    include: {
      _count: {
        select: {
          transactions: true,
          budgets: true,
        },
      },
    },
  });
}

// --------------------------------------------------
// GET CATEGORY BY ID
// --------------------------------------------------

export async function getCategoryById(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          transactions: true,
          budgets: true,
        },
      },
    },
  });

  if (!category) {
    throw new Error("Category not found.");
  }

  return category;
}

// --------------------------------------------------
// UPDATE CATEGORY
// --------------------------------------------------

export async function updateCategory(
  id: string,
  data: UpdateCategoryInput,
) {
  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    throw new Error("Category not found.");
  }

  const nextName = data.name ?? category.name;
  const nextType = data.type ?? category.type;

  const duplicate = await prisma.category.findFirst({
    where: {
      id: { not: id },
      name: {
        equals: nextName,
        mode: "insensitive",
      },
      type: nextType,
    },
  });

  if (duplicate) {
    throw new Error("Another category with this name and type already exists.");
  }

  return prisma.category.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.color !== undefined && { color: data.color }),
      ...(data.icon !== undefined && { icon: data.icon }),
    },
  });
}

// --------------------------------------------------
// ARCHIVE CATEGORY
// --------------------------------------------------

export async function archiveCategory(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    throw new Error("Category not found.");
  }

  if (category.isArchived) {
    throw new Error("Category is already archived.");
  }

  return prisma.category.update({
    where: { id },
    data: {
      isArchived: true,
    },
  });
}

// --------------------------------------------------
// RESTORE CATEGORY
// --------------------------------------------------

export async function restoreCategory(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    throw new Error("Category not found.");
  }

  if (!category.isArchived) {
    throw new Error("Category is already active.");
  }

  return prisma.category.update({
    where: { id },
    data: {
      isArchived: false,
    },
  });
}

// --------------------------------------------------
// CATEGORY STATISTICS
// --------------------------------------------------

export async function getCategoryStatistics(id: string) {
  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    throw new Error("Category not found.");
  }

  const [transactionCount, transactionAggregate, latestTransactions] =
    await Promise.all([
      prisma.transaction.count({
        where: { categoryId: id },
      }),

      prisma.transaction.aggregate({
        where: { categoryId: id },
        _sum: {
          amount: true,
        },
        _avg: {
          amount: true,
        },
      }),

      prisma.transaction.findMany({
        where: { categoryId: id },
        orderBy: {
          occurredAt: "desc",
        },
        take: 5,
        include: {
          wallet: true,
        },
      }),
    ]);

  return {
    category,
    statistics: {
      transactionCount,
      totalAmount: transactionAggregate._sum.amount?.toString() ?? "0",
      averageAmount: transactionAggregate._avg.amount?.toString() ?? "0",
    },
    latestTransactions,
  };
}

// --------------------------------------------------
// INITIALIZE DEFAULT CATEGORIES
// --------------------------------------------------

export async function getDefaultCategories() {
  const defaults = [
    { name: "Salary", type: TransactionType.INCOME, color: "#22C55E", icon: "wallet" },
    { name: "Business", type: TransactionType.INCOME, color: "#14B8A6", icon: "briefcase" },
    { name: "Investment", type: TransactionType.INCOME, color: "#3B82F6", icon: "trending-up" },
    { name: "Other Income", type: TransactionType.INCOME, color: "#8B5CF6", icon: "plus-circle" },

    { name: "Food", type: TransactionType.EXPENSE, color: "#F97316", icon: "utensils" },
    { name: "Shopping", type: TransactionType.EXPENSE, color: "#EC4899", icon: "shopping-bag" },
    { name: "Transport", type: TransactionType.EXPENSE, color: "#0EA5E9", icon: "car" },
    { name: "Bills", type: TransactionType.EXPENSE, color: "#EAB308", icon: "receipt" },
    { name: "Entertainment", type: TransactionType.EXPENSE, color: "#A855F7", icon: "clapperboard" },
    { name: "Health", type: TransactionType.EXPENSE, color: "#EF4444", icon: "heart-pulse" },
    { name: "Education", type: TransactionType.EXPENSE, color: "#6366F1", icon: "graduation-cap" },
    { name: "Other Expense", type: TransactionType.EXPENSE, color: "#71717A", icon: "shapes" },
  ];

  return prisma.$transaction(
    defaults.map((category) =>
      prisma.category.upsert({
        where: {
          name_type: {
            name: category.name,
            type: category.type,
          },
        },
        update: {},
        create: {
          ...category,
          isDefault: true,
        },
      }),
    ),
  );
}
