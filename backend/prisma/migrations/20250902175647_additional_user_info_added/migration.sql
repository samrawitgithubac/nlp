/*
  Warnings:

  - You are about to drop the column `dateOfBirth` on the `users` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "users" DROP CONSTRAINT "users_maritalStatusId_fkey";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "dateOfBirth";

-- CreateTable
CREATE TABLE "AdditionalUserInfo" (
    "userId" TEXT NOT NULL,
    "dateOfBirth" DATE,
    "maritalStatusId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "AdditionalUserInfo_userId_key" ON "AdditionalUserInfo"("userId");

-- AddForeignKey
ALTER TABLE "AdditionalUserInfo" ADD CONSTRAINT "AdditionalUserInfo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdditionalUserInfo" ADD CONSTRAINT "AdditionalUserInfo_maritalStatusId_fkey" FOREIGN KEY ("maritalStatusId") REFERENCES "MaritalStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;
