/*
  Warnings:

  - You are about to drop the `CervicalQuestionnaireMode` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "CervicalQuestionnaireMode" DROP CONSTRAINT "CervicalQuestionnaireMode_modeId_fkey";

-- DropForeignKey
ALTER TABLE "CervicalQuestionnaireMode" DROP CONSTRAINT "CervicalQuestionnaireMode_questionnaireId_fkey";

-- AlterTable
ALTER TABLE "CervicalQuestionnaire" ADD COLUMN     "modeId" TEXT;

-- DropTable
DROP TABLE "CervicalQuestionnaireMode";

-- AddForeignKey
ALTER TABLE "CervicalQuestionnaire" ADD CONSTRAINT "CervicalQuestionnaire_modeId_fkey" FOREIGN KEY ("modeId") REFERENCES "Mode"("id") ON DELETE SET NULL ON UPDATE CASCADE;
