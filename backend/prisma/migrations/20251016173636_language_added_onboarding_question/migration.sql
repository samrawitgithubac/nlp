/*
  Warnings:

  - You are about to drop the column `text` on the `OnboardingQuestion` table. All the data in the column will be lost.
  - Added the required column `languageId` to the `OnboardingQuestion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `question` to the `OnboardingQuestion` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "OnboardingQuestion" DROP COLUMN "text",
ADD COLUMN     "languageId" INTEGER NOT NULL,
ADD COLUMN     "question" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "OnboardingQuestion" ADD CONSTRAINT "OnboardingQuestion_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "LanguageOption"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
