
import { Prisma, GoalStatus } from "../../generated/prisma/client.js";
import { prisma } from "../../config/prisma.js";

import type {
  CreateGoalInput,
  UpdateGoalInput,
  GoalContributionInput,
  GoalListQuery,
} from "./goal.validation.js";

function formatGoal(goal: {
  id: string;
  name: string;
  description: string | null;
  target: Prisma.Decimal;
  saved: Prisma.Decimal;
  deadline: Date | null;
  status: GoalStatus;
  createdAt: Date;
  updatedAt: Date;
}) {
  const target = Number(goal.target.toString());
  const saved = Number(goal.saved.toString());

  return {
    ...goal,
    target: goal.target.toString(),
    saved: goal.saved.toString(),
    remaining: Math.max(target - saved, 0).toFixed(2),
    percentage:
      target > 0
        ? Number(((saved / target) * 100).toFixed(2))
        : 0,
    isCompleted: saved >= target,
    isOverdue:
      goal.deadline !== null &&
      goal.deadline < new Date() &&
      saved < target &&
      goal.status === GoalStatus.ACTIVE,
  };
}

export async function createGoal(data: CreateGoalInput) {
  if (data.saved > data.target) {
    throw new Error("Saved amount cannot exceed target.");
  }

  const goal = await prisma.goal.create({
    data: {
      name: data.name,
      description: data.description ?? null,
      target: new Prisma.Decimal(data.target),
      saved: new Prisma.Decimal(data.saved),
      deadline: data.deadline ?? null,
      status:
        data.saved >= data.target
          ? GoalStatus.COMPLETED
          : GoalStatus.ACTIVE,
    },
  });

  return formatGoal(goal);
}

export async function getAllGoals(filters: GoalListQuery) {
  const { status, search, page, limit } = filters;

  const where: Prisma.GoalWhereInput = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          name: {
            contains: search,
            mode: "insensitive",
          },
        }
      : {}),
  };

  const [goals, total] = await prisma.$transaction([
    prisma.goal.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.goal.count({ where }),
  ]);

  return {
    data: goals.map(formatGoal),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getGoalById(id: string) {
  const goal = await prisma.goal.findUnique({
    where: { id },
  });

  if (!goal) {
    throw new Error("Goal not found.");
  }

  return formatGoal(goal);
}

export async function updateGoal(
  id: string,
  data: UpdateGoalInput,
) {
  const existing = await prisma.goal.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Goal not found.");
  }

  const target =
    data.target !== undefined
      ? new Prisma.Decimal(data.target)
      : existing.target;

  if (existing.saved.greaterThan(target)) {
    throw new Error("Target cannot be lower than saved amount.");
  }

  let status = data.status ?? existing.status;

  if (existing.saved.equals(target)) {
    status = GoalStatus.COMPLETED;
  } else if (status === GoalStatus.COMPLETED) {
    status = GoalStatus.ACTIVE;
  }

  const goal = await prisma.goal.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && {
        description: data.description,
      }),
      ...(data.target !== undefined && { target }),
      ...(data.deadline !== undefined && {
        deadline: data.deadline,
      }),
      status,
    },
  });

  return formatGoal(goal);
}

export async function addGoalContribution(
  id: string,
  data: GoalContributionInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.goal.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error("Goal not found.");
    }

    if (existing.status !== GoalStatus.ACTIVE) {
      throw new Error("Only active goals can receive contributions.");
    }

    const newSaved = existing.saved.plus(
      new Prisma.Decimal(data.amount),
    );

    if (newSaved.greaterThan(existing.target)) {
      throw new Error("Contribution exceeds remaining amount.");
    }

    const goal = await tx.goal.update({
      where: { id },
      data: {
        saved: newSaved,
        status: newSaved.equals(existing.target)
          ? GoalStatus.COMPLETED
          : GoalStatus.ACTIVE,
      },
    });

    return formatGoal(goal);
  });
}

export async function withdrawGoalContribution(
  id: string,
  data: GoalContributionInput,
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.goal.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error("Goal not found.");
    }

    const newSaved = existing.saved.minus(
      new Prisma.Decimal(data.amount),
    );

    if (newSaved.lessThan(0)) {
      throw new Error("Withdrawal exceeds saved amount.");
    }

    const goal = await tx.goal.update({
      where: { id },
      data: {
        saved: newSaved,
        status: newSaved.greaterThanOrEqualTo(existing.target)
          ? GoalStatus.COMPLETED
          : GoalStatus.ACTIVE,
      },
    });

    return formatGoal(goal);
  });
}

export async function deleteGoal(id: string) {
  const existing = await prisma.goal.findUnique({
    where: { id },
  });

  if (!existing) {
    throw new Error("Goal not found.");
  }

  await prisma.goal.delete({
    where: { id },
  });

  return {
    message: "Goal deleted successfully.",
  };
}

export async function getGoalSummary() {
  const goals = await prisma.goal.findMany();

  const totalTarget = goals.reduce(
    (sum, goal) => sum + Number(goal.target.toString()),
    0,
  );

  const totalSaved = goals.reduce(
    (sum, goal) => sum + Number(goal.saved.toString()),
    0,
  );

  return {
    totalGoals: goals.length,
    activeGoals: goals.filter(
      (goal) => goal.status === GoalStatus.ACTIVE,
    ).length,
    completedGoals: goals.filter(
      (goal) => goal.status === GoalStatus.COMPLETED,
    ).length,
    pausedGoals: goals.filter(
      (goal) => goal.status === GoalStatus.PAUSED,
    ).length,
    totalTarget: totalTarget.toFixed(2),
    totalSaved: totalSaved.toFixed(2),
    totalRemaining: Math.max(totalTarget - totalSaved, 0).toFixed(2),
    overallProgress:
      totalTarget > 0
        ? Number(((totalSaved / totalTarget) * 100).toFixed(2))
        : 0,
  };
}
