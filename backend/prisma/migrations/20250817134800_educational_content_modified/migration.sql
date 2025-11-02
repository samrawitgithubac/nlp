/*
  Warnings:

  - A unique constraint covering the columns `[modeId]` on the table `CervicalQuestionnaire` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "EduSubTopic" ADD COLUMN     "order" INTEGER;

-- AlterTable
ALTER TABLE "Paragraph" ADD COLUMN     "order" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "CervicalQuestionnaire_modeId_key" ON "CervicalQuestionnaire"("modeId");
