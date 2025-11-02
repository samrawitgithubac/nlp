/*
  Warnings:

  - You are about to drop the column `onboardingQuestionId` on the `AgeGroup` table. All the data in the column will be lost.
  - You are about to drop the column `onboardingQuestionId` on the `MaritalStatus` table. All the data in the column will be lost.
  - You are about to drop the column `onboardingQuestionId` on the `Mode` table. All the data in the column will be lost.
  - You are about to drop the column `onboardingQuestionId` on the `Sex` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `AgeGroup` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "AgeGroup" DROP CONSTRAINT "AgeGroup_onboardingQuestionId_fkey";

-- DropForeignKey
ALTER TABLE "MaritalStatus" DROP CONSTRAINT "MaritalStatus_onboardingQuestionId_fkey";

-- DropForeignKey
ALTER TABLE "Mode" DROP CONSTRAINT "Mode_onboardingQuestionId_fkey";

-- DropForeignKey
ALTER TABLE "Sex" DROP CONSTRAINT "Sex_onboardingQuestionId_fkey";

-- AlterTable
ALTER TABLE "AgeGroup" DROP COLUMN "onboardingQuestionId";

-- AlterTable
ALTER TABLE "MaritalStatus" DROP COLUMN "onboardingQuestionId";

-- AlterTable
ALTER TABLE "Mode" DROP COLUMN "onboardingQuestionId";

-- AlterTable
ALTER TABLE "Sex" DROP COLUMN "onboardingQuestionId";

-- CreateTable
CREATE TABLE "_ModeToOnboardingQuestion" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ModeToOnboardingQuestion_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_MaritalStatusToOnboardingQuestion" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_MaritalStatusToOnboardingQuestion_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_AgeGroupToOnboardingQuestion" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_AgeGroupToOnboardingQuestion_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_OnboardingQuestionToSex" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_OnboardingQuestionToSex_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ModeToOnboardingQuestion_B_index" ON "_ModeToOnboardingQuestion"("B");

-- CreateIndex
CREATE INDEX "_MaritalStatusToOnboardingQuestion_B_index" ON "_MaritalStatusToOnboardingQuestion"("B");

-- CreateIndex
CREATE INDEX "_AgeGroupToOnboardingQuestion_B_index" ON "_AgeGroupToOnboardingQuestion"("B");

-- CreateIndex
CREATE INDEX "_OnboardingQuestionToSex_B_index" ON "_OnboardingQuestionToSex"("B");

-- CreateIndex
CREATE UNIQUE INDEX "AgeGroup_name_key" ON "AgeGroup"("name");

-- AddForeignKey
ALTER TABLE "_ModeToOnboardingQuestion" ADD CONSTRAINT "_ModeToOnboardingQuestion_A_fkey" FOREIGN KEY ("A") REFERENCES "Mode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ModeToOnboardingQuestion" ADD CONSTRAINT "_ModeToOnboardingQuestion_B_fkey" FOREIGN KEY ("B") REFERENCES "OnboardingQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MaritalStatusToOnboardingQuestion" ADD CONSTRAINT "_MaritalStatusToOnboardingQuestion_A_fkey" FOREIGN KEY ("A") REFERENCES "MaritalStatus"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_MaritalStatusToOnboardingQuestion" ADD CONSTRAINT "_MaritalStatusToOnboardingQuestion_B_fkey" FOREIGN KEY ("B") REFERENCES "OnboardingQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AgeGroupToOnboardingQuestion" ADD CONSTRAINT "_AgeGroupToOnboardingQuestion_A_fkey" FOREIGN KEY ("A") REFERENCES "AgeGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AgeGroupToOnboardingQuestion" ADD CONSTRAINT "_AgeGroupToOnboardingQuestion_B_fkey" FOREIGN KEY ("B") REFERENCES "OnboardingQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OnboardingQuestionToSex" ADD CONSTRAINT "_OnboardingQuestionToSex_A_fkey" FOREIGN KEY ("A") REFERENCES "OnboardingQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_OnboardingQuestionToSex" ADD CONSTRAINT "_OnboardingQuestionToSex_B_fkey" FOREIGN KEY ("B") REFERENCES "Sex"("id") ON DELETE CASCADE ON UPDATE CASCADE;
