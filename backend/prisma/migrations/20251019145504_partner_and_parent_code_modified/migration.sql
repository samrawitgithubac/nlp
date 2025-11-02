/*
  Warnings:

  - You are about to drop the column `otp` on the `ParentCode` table. All the data in the column will be lost.
  - You are about to drop the column `otp` on the `PartnerCode` table. All the data in the column will be lost.
  - Added the required column `code` to the `ParentCode` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `PartnerCode` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ParentCode" DROP COLUMN "otp",
ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "PartnerCode" DROP COLUMN "otp",
ADD COLUMN     "code" TEXT NOT NULL;
