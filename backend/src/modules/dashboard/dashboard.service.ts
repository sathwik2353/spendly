
import {
  Prisma,
  TransactionType,
  BillStatus,
  GoalStatus,
} from "../../generated/prisma/client.js";

import { prisma } from "../../config/prisma.js";
import type { DashboardQuery } from "./dashboard.validation.js";

function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    1,
  );
}

function decimalNumber(
  value: Prisma.Decimal | null | undefined,
): number {
  return value ? value.toNumber() : 0;
}

function formatMoney(value: number): string {
  return value.toFixed(2);
}

function resolveDateRange(query: DashboardQuery) {
  const now = new Date();

  return {
    startDate: query.startDate
      ? startOfDay(query.startDate)
      : startOfMonth(now),

    endDate: query.endDate
      ? new Date(
          query.endDate.getFullYear(),
          query.endDate.getMonth(),
          query.endDate.getDate() + 1,
        )
      : endOfMonth(now),
  };
}

// --------------------------------------------------
// DASHBOARD OVERVIEW
// --------------------------------------------------

export async function getDashboardOverview(
  query: DashboardQuery = {},
) {
  const { startDate, endDate } = resolveDateRange(query);

  const [
    wallets,
    allTransactions,
    periodTransactions,
    activeBudgets,
    activeGoals,
    pendingBills,
  ] = await Promise.all([
    prisma.wallet.findMany({
      where: { isArchived: false },
      select: {
        id: true,
        name: true,
        type: true,
        openingBalance: true,
        currency: true,
        color: true,
      },
    }),

    prisma.transaction.groupBy({
      by: ["type"],
      _sum: { amount: true },
      where: {
        type: {
          in: [
            TransactionType.INCOME,
            TransactionType.EXPENSE,
          ],
        },
      },
    }),

    prisma.transaction.groupBy({
      by: ["type"],
      _sum: { amount: true },
      where: {
        occurredAt: {
          gte: startDate,
          lt: endDate,
        },
        type: {
          in: [
            TransactionType.INCOME,
            TransactionType.EXPENSE,
          ],
        },
      },
    }),

    prisma.budget.count(),

    prisma.goal.count({
      where: { status: GoalStatus.ACTIVE },
    }),

    prisma.bill.count({
      where: {
        status: {
          in: [
            BillStatus.PENDING,
            BillStatus.OVERDUE,
          ],
        },
      },
    }),
  ]);

  const openingBalance = wallets.reduce(
    (total, wallet) =>
      total + decimalNumber(wallet.openingBalance),
    0,
  );

  const totalIncome = decimalNumber(
    allTransactions.find(
      (item) => item.type === TransactionType.INCOME,
    )?._sum.amount,
  );

  const totalExpenses = decimalNumber(
    allTransactions.find(
      (item) => item.type === TransactionType.EXPENSE,
    )?._sum.amount,
  );

  const monthlyIncome = decimalNumber(
    periodTransactions.find(
      (item) => item.type === TransactionType.INCOME,
    )?._sum.amount,
  );

  const monthlyExpenses = decimalNumber(
    periodTransactions.find(
      (item) => item.type === TransactionType.EXPENSE,
    )?._sum.amount,
  );

  const totalBalance =
    openingBalance + totalIncome - totalExpenses;

  return {
    balance: formatMoney(totalBalance),

    income: formatMoney(monthlyIncome),

    expenses: formatMoney(monthlyExpenses),

    cashFlow: formatMoney(
      monthlyIncome - monthlyExpenses,
    ),

    currency: wallets[0]?.currency ?? "INR",

    walletCount: wallets.length,

    activeBudgetCount: activeBudgets,

    activeGoalCount: activeGoals,

    unpaidBillCount: pendingBills,

    period: {
      startDate,
      endDate: new Date(endDate.getTime() - 1),
    },
  };
}

// --------------------------------------------------
// SIX-MONTH CASH FLOW
// --------------------------------------------------

export async function getCashFlowAnalytics() {
  const now = new Date();

  const months = Array.from(
    { length: 6 },
    (_, index) =>
      new Date(
        now.getFullYear(),
        now.getMonth() - 5 + index,
        1,
      ),
  );

  const results = await Promise.all(
    months.map(async (month) => {
      const nextMonth = new Date(
        month.getFullYear(),
        month.getMonth() + 1,
        1,
      );

      const grouped =
        await prisma.transaction.groupBy({
          by: ["type"],
          _sum: { amount: true },
          where: {
            occurredAt: {
              gte: month,
              lt: nextMonth,
            },
            type: {
              in: [
                TransactionType.INCOME,
                TransactionType.EXPENSE,
              ],
            },
          },
        });

      const income = decimalNumber(
        grouped.find(
          (item) => item.type === TransactionType.INCOME,
        )?._sum.amount,
      );

      const expenses = decimalNumber(
        grouped.find(
          (item) => item.type === TransactionType.EXPENSE,
        )?._sum.amount,
      );

      return {
        month: month.toLocaleString("en-IN", {
          month: "short",
          year: "numeric",
        }),
        income: formatMoney(income),
        expenses: formatMoney(expenses),
        cashFlow: formatMoney(income - expenses),
      };
    }),
  );

  return results;
}

// --------------------------------------------------
// EXPENSE BREAKDOWN
// --------------------------------------------------

export async function getExpenseBreakdown(
  query: DashboardQuery = {},
) {
  const { startDate, endDate } = resolveDateRange(query);

  const grouped = await prisma.transaction.groupBy({
    by: ["categoryId"],
    _sum: { amount: true },
    where: {
      type: TransactionType.EXPENSE,
      categoryId: { not: null },
      occurredAt: {
        gte: startDate,
        lt: endDate,
      },
    },
    orderBy: {
      _sum: {
        amount: "desc",
      },
    },
  });

  const categoryIds = grouped
    .map((item) => item.categoryId)
    .filter((id): id is string => id !== null);

  const categories = await prisma.category.findMany({
    where: {
      id: { in: categoryIds },
    },
    select: {
      id: true,
      name: true,
      color: true,
      icon: true,
    },
  });

  const categoryMap = new Map(
    categories.map((category) => [
      category.id,
      category,
    ]),
  );

  const total = grouped.reduce(
    (sum, item) =>
      sum + decimalNumber(item._sum.amount),
    0,
  );

  const data = grouped.map((item) => {
    const amount = decimalNumber(item._sum.amount);
    const category = item.categoryId
      ? categoryMap.get(item.categoryId)
      : undefined;

    return {
      categoryId: item.categoryId,
      categoryName: category?.name ?? "Uncategorized",
      color: category?.color ?? null,
      icon: category?.icon ?? null,
      amount: formatMoney(amount),
      percentage:
        total > 0
          ? Number(((amount / total) * 100).toFixed(2))
          : 0,
    };
  });

  return {
    totalExpenses: formatMoney(total),
    categories: data,
  };
}

// --------------------------------------------------
// RECENT TRANSACTIONS
// --------------------------------------------------

export async function getRecentTransactions(
  limit = 10,
) {
  const transactions = await prisma.transaction.findMany({
    take: Math.min(Math.max(limit, 1), 50),
    orderBy: {
      occurredAt: "desc",
    },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          color: true,
          icon: true,
        },
      },
      wallet: {
        select: {
          id: true,
          name: true,
          currency: true,
        },
      },
      transferTo: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return transactions.map((transaction) => ({
    ...transaction,
    amount: transaction.amount.toString(),
  }));
}

// --------------------------------------------------
// UPCOMING AND OVERDUE BILLS
// --------------------------------------------------

export async function getUpcomingBills() {
  const today = startOfDay(new Date());

  const bills = await prisma.bill.findMany({
    where: {
      OR: [
        { status: BillStatus.OVERDUE },
        {
          status: BillStatus.PENDING,
          dueDate: { gte: today },
        },
      ],
    },
    orderBy: {
      dueDate: "asc",
    },
    take: 5,
  });

  return bills.map((bill) => ({
    ...bill,
    amount: bill.amount.toString(),
    daysUntilDue: Math.ceil(
      (startOfDay(bill.dueDate).getTime() -
        today.getTime()) /
        86400000,
    ),
  }));
}

// --------------------------------------------------
// ACTIVE GOALS
// --------------------------------------------------

export async function getActiveGoals() {
  const goals = await prisma.goal.findMany({
    where: {
      status: GoalStatus.ACTIVE,
    },
    orderBy: {
      deadline: "asc",
    },
    take: 5,
  });

  return goals.map((goal) => {
    const target = decimalNumber(goal.target);
    const saved = decimalNumber(goal.saved);

    return {
      ...goal,
      target: formatMoney(target),
      saved: formatMoney(saved),
      remaining: formatMoney(
        Math.max(target - saved, 0),
      ),
      progress:
        target > 0
          ? Number(
              Math.min(
                (saved / target) * 100,
                100,
              ).toFixed(2),
            )
          : 0,
    };
  });
}

// --------------------------------------------------
// COMPLETE DASHBOARD
// --------------------------------------------------

export async function getCompleteDashboard(
  query: DashboardQuery = {},
) {
  const [
    overview,
    cashFlow,
    expenseBreakdown,
    recentTransactions,
    upcomingBills,
    activeGoals,
  ] = await Promise.all([
    getDashboardOverview(query),
    getCashFlowAnalytics(),
    getExpenseBreakdown(query),
    getRecentTransactions(10),
    getUpcomingBills(),
    getActiveGoals(),
  ]);

  return {
    overview,
    cashFlow,
    expenseBreakdown,
    recentTransactions,
    upcomingBills,
    activeGoals,
    generatedAt: new Date(),
  };
}
