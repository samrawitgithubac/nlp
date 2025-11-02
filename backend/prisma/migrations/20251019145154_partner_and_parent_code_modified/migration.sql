/*
  Warnings:

  - A unique constraint covering the columns `[userId,email]` on the table `ParentCode` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,email]` on the table `PartnerCode` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "ParentCode_userId_email_key" ON "ParentCode"("userId", "email");

-- CreateIndex
CREATE UNIQUE INDEX "PartnerCode_userId_email_key" ON "PartnerCode"("userId", "email");
