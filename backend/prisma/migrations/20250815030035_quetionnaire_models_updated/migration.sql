/*
  Warnings:

  - You are about to drop the column `selectedOptionId` on the `CervicalAnswer` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,questionId]` on the table `CervicalAnswer` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[questionnaireId,code]` on the table `CervicalQuestion` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "CervicalAnswer" DROP CONSTRAINT "CervicalAnswer_selectedOptionId_fkey";

-- AlterTable
ALTER TABLE "CervicalAnswer" DROP COLUMN "selectedOptionId",
ADD COLUMN     "cervicalAnswerOptionId" TEXT;

-- CreateTable
CREATE TABLE "CervicalAnswerSelectedOption" (
    "answerId" TEXT NOT NULL,
    "answerOptionId" TEXT NOT NULL,

    CONSTRAINT "CervicalAnswerSelectedOption_pkey" PRIMARY KEY ("answerId","answerOptionId")
);

-- CreateIndex
CREATE UNIQUE INDEX "CervicalAnswer_userId_questionId_key" ON "CervicalAnswer"("userId", "questionId");

-- CreateIndex
CREATE UNIQUE INDEX "CervicalQuestion_questionnaireId_code_key" ON "CervicalQuestion"("questionnaireId", "code");

-- AddForeignKey
ALTER TABLE "CervicalAnswer" ADD CONSTRAINT "CervicalAnswer_cervicalAnswerOptionId_fkey" FOREIGN KEY ("cervicalAnswerOptionId") REFERENCES "CervicalAnswerOption"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalAnswerSelectedOption" ADD CONSTRAINT "CervicalAnswerSelectedOption_answerId_fkey" FOREIGN KEY ("answerId") REFERENCES "CervicalAnswer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalAnswerSelectedOption" ADD CONSTRAINT "CervicalAnswerSelectedOption_answerOptionId_fkey" FOREIGN KEY ("answerOptionId") REFERENCES "CervicalAnswerOption"("id") ON DELETE CASCADE ON UPDATE CASCADE;
