-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "isArchived" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "AppLockSession" (
    "id" UUID NOT NULL,
    "tokenId" UUID NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AppLockSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AppLockSession_tokenId_key" ON "AppLockSession"("tokenId");

-- CreateIndex
CREATE INDEX "AppLockSession_expiresAt_idx" ON "AppLockSession"("expiresAt");

-- CreateIndex
CREATE INDEX "AppLockSession_revokedAt_idx" ON "AppLockSession"("revokedAt");

-- CreateIndex
CREATE INDEX "Category_isArchived_idx" ON "Category"("isArchived");
