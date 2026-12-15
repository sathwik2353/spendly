-- CreateTable
CREATE TABLE "AppLockSettings" (
    "id" TEXT NOT NULL DEFAULT 'primary',
    "passwordHash" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppLockSettings_pkey" PRIMARY KEY ("id")
);
