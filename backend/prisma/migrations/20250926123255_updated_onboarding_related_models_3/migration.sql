/*
  Warnings:

  - You are about to drop the column `value` on the `OnboardingAnswerOption` table. All the data in the column will be lost.
  - You are about to drop the column `answer` on the `UserOnboardingAnswer` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[code]` on the table `OnboardingAnswerOption` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[code]` on the table `OnboardingQuestion` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `code` to the `OnboardingAnswerOption` table without a default value. This is not possible if the table is not empty.
  - Added the required column `answerType` to the `OnboardingQuestion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `OnboardingQuestion` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "OnboardingAnswerOption" DROP COLUMN "value",
ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "OnboardingQuestion" ADD COLUMN     "answerType" "QuestionnaireAnswerType" NOT NULL,
ADD COLUMN     "code" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "UserOnboardingAnswer" DROP COLUMN "answer",
ADD COLUMN     "onboaringAnswerOptionId" TEXT,
ADD COLUMN     "valueBoolean" BOOLEAN,
ADD COLUMN     "valueDate" TIMESTAMP(3),
ADD COLUMN     "valueNumber" DOUBLE PRECISION,
ADD COLUMN     "valueText" TEXT;

-- CreateTable
CREATE TABLE "OnboardingAnswerSelectedOption" (
    "answerId" TEXT NOT NULL,
    "answerOptionId" TEXT NOT NULL,

    CONSTRAINT "OnboardingAnswerSelectedOption_pkey" PRIMARY KEY ("answerId","answerOptionId")
);

-- CreateIndex
CREATE UNIQUE INDEX "OnboardingAnswerOption_code_key" ON "OnboardingAnswerOption"("code");

-- CreateIndex
CREATE UNIQUE INDEX "OnboardingQuestion_code_key" ON "OnboardingQuestion"("code");

-- AddForeignKey
ALTER TABLE "UserOnboardingAnswer" ADD CONSTRAINT "UserOnboardingAnswer_onboaringAnswerOptionId_fkey" FOREIGN KEY ("onboaringAnswerOptionId") REFERENCES "OnboardingAnswerOption"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnboardingAnswerSelectedOption" ADD CONSTRAINT "OnboardingAnswerSelectedOption_answerId_fkey" FOREIGN KEY ("answerId") REFERENCES "UserOnboardingAnswer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnboardingAnswerSelectedOption" ADD CONSTRAINT "OnboardingAnswerSelectedOption_answerOptionId_fkey" FOREIGN KEY ("answerOptionId") REFERENCES "OnboardingAnswerOption"("id") ON DELETE CASCADE ON UPDATE CASCADE;
