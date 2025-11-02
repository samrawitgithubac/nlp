/*
  Warnings:

  - You are about to drop the column `ageGroup` on the `OnboardingQuestion` table. All the data in the column will be lost.
  - You are about to drop the column `category` on the `OnboardingQuestion` table. All the data in the column will be lost.
  - You are about to drop the column `maritalStatusId` on the `OnboardingQuestion` table. All the data in the column will be lost.
  - You are about to drop the column `sexId` on the `OnboardingQuestion` table. All the data in the column will be lost.
  - You are about to drop the column `userModeModeId` on the `OnboardingQuestion` table. All the data in the column will be lost.
  - You are about to drop the column `userModeUserId` on the `OnboardingQuestion` table. All the data in the column will be lost.
  - You are about to drop the column `subtopicSubtopicId` on the `Paragraph` table. All the data in the column will be lost.
  - You are about to drop the column `ageGroup` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `dateOfBirth` on the `users` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "OnboardingQuestion" DROP CONSTRAINT "OnboardingQuestion_maritalStatusId_fkey";

-- DropForeignKey
ALTER TABLE "OnboardingQuestion" DROP CONSTRAINT "OnboardingQuestion_sexId_fkey";

-- DropForeignKey
ALTER TABLE "OnboardingQuestion" DROP CONSTRAINT "OnboardingQuestion_userModeUserId_userModeModeId_fkey";

-- DropForeignKey
ALTER TABLE "Paragraph" DROP CONSTRAINT "Paragraph_subtopicSubtopicId_fkey";

-- AlterTable
ALTER TABLE "MaritalStatus" ADD COLUMN     "onboardingQuestionId" TEXT;

-- AlterTable
ALTER TABLE "Mode" ADD COLUMN     "onboardingQuestionId" TEXT;

-- AlterTable
ALTER TABLE "OnboardingQuestion" DROP COLUMN "ageGroup",
DROP COLUMN "category",
DROP COLUMN "maritalStatusId",
DROP COLUMN "sexId",
DROP COLUMN "userModeModeId",
DROP COLUMN "userModeUserId";

-- AlterTable
ALTER TABLE "Paragraph" DROP COLUMN "subtopicSubtopicId";

-- AlterTable
ALTER TABLE "Sex" ADD COLUMN     "onboardingQuestionId" TEXT;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "ageGroup",
DROP COLUMN "dateOfBirth";

-- DropEnum
DROP TYPE "QuestionCategory";

-- CreateTable
CREATE TABLE "AgeGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minAge" INTEGER,
    "maxAge" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "onboardingQuestionId" TEXT,

    CONSTRAINT "AgeGroup_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Mode" ADD CONSTRAINT "Mode_onboardingQuestionId_fkey" FOREIGN KEY ("onboardingQuestionId") REFERENCES "OnboardingQuestion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sex" ADD CONSTRAINT "Sex_onboardingQuestionId_fkey" FOREIGN KEY ("onboardingQuestionId") REFERENCES "OnboardingQuestion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaritalStatus" ADD CONSTRAINT "MaritalStatus_onboardingQuestionId_fkey" FOREIGN KEY ("onboardingQuestionId") REFERENCES "OnboardingQuestion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgeGroup" ADD CONSTRAINT "AgeGroup_onboardingQuestionId_fkey" FOREIGN KEY ("onboardingQuestionId") REFERENCES "OnboardingQuestion"("id") ON DELETE SET NULL ON UPDATE CASCADE;
