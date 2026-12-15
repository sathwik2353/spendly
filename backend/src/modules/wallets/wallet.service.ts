
import { prisma } from "../../config/prisma.js";
import { Prisma, TransactionType } from "../../generated/prisma/client.js";

type CreateWalletInput = {
  name: string;
  type: string;
  openingBalance: number;
  currency: string;
  color?: string | null;
};

type UpdateWalletInput = {
  name?: string;
  type?: string;
  openingBalance?: number;
  currency?: string;
  color?: string | null;
};

export async function getAllWallets(includeArchived = false) {
  const wallets = await prisma.wallet.findMany({
    where: includeArchived ? {} : { isArchived: false },
    orderBy: { createdAt: "desc" },
  });

  const walletIds = wallets.map((wallet) => wallet.id);

  if (walletIds.length === 0) return [];

  const transactions = await prisma.transaction.findMany({
    where: {
      OR: [
        { walletId: { in: walletIds } },
        { transferToId: { in: walletIds } },
      ],
    },
    select: {
      walletId: true,
      transferToId: true,
      type: true,
      amount: true,
    },
  });

  return wallets.map((wallet) => {
    let income = new Prisma.Decimal(0);
    let expenses = new Prisma.Decimal(0);
    let transfersIn = new Prisma.Decimal(0);
    let transfersOut = new Prisma.Decimal(0);

    for (const transaction of transactions) {
      if (
        transaction.walletId === wallet.id &&
        transaction.type === TransactionType.INCOME
      ) {
        income = income.plus(transaction.amount);
      }

      if (
        transaction.walletId === wallet.id &&
        transaction.type === TransactionType.EXPENSE
      ) {
        expenses = expenses.plus(transaction.amount);
      }

      if (
        transaction.walletId === wallet.id &&
        transaction.type === TransactionType.TRANSFER
      ) {
        transfersOut = transfersOut.plus(transaction.amount);
      }

      if (
        transaction.transferToId === wallet.id &&
        transaction.type === TransactionType.TRANSFER
      ) {
        transfersIn = transfersIn.plus(transaction.amount);
      }
    }

    const balance = wallet.openingBalance
      .plus(income)
      .minus(expenses)
      .minus(transfersOut)
      .plus(transfersIn);

    return {
      ...wallet,
      openingBalance: wallet.openingBalance.toString(),
      income: income.toString(),
      expenses: expenses.toString(),
      transfersIn: transfersIn.toString(),
      transfersOut: transfersOut.toString(),
      balance: balance.toString(),
    };
  });
}

export async function getWalletById(id: string) {
  const wallet = await prisma.wallet.findUnique({
    where: { id },
  });

  if (!wallet) {
    throw new Error("Wallet not found");
  }

  return wallet;
}

export async function createWallet(data: CreateWalletInput) {
  return prisma.wallet.create({
    data: {
      name: data.name,
      type: data.type,
      openingBalance: new Prisma.Decimal(data.openingBalance),
      currency: data.currency,
      color: data.color ?? null,
    },
  });
}

export async function updateWallet(
  id: string,
  data: UpdateWalletInput,
) {
  await getWalletById(id);

  return prisma.wallet.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.openingBalance !== undefined && {
        openingBalance: new Prisma.Decimal(data.openingBalance),
      }),
      ...(data.currency !== undefined && { currency: data.currency }),
      ...(data.color !== undefined && { color: data.color }),
    },
  });
}

export async function deleteWallet(id: string) {
  await getWalletById(id);

  return prisma.wallet.update({
    where: { id },
    data: { isArchived: true },
  });
}

export async function setWalletArchived(
  id: string,
  isArchived: boolean,
) {
  await getWalletById(id);

  return prisma.wallet.update({
    where: { id },
    data: { isArchived },
  });
}

export async function getWalletTransactions(
  id: string,
  page = 1,
  limit = 20,
) {
  await getWalletById(id);

  const skip = (page - 1) * limit;

  const where = {
    OR: [
      { walletId: id },
      { transferToId: id },
    ],
  };

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: {
        category: true,
        wallet: true,
        transferTo: true,
      },
      orderBy: { occurredAt: "desc" },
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
    },
  };
}
