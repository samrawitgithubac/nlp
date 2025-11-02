-- CreateTable
CREATE TABLE "CervicalQuestionnaireMode" (
    "questionnaireId" TEXT NOT NULL,
    "modeId" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "CervicalQuestionnaireMode_questionnaireId_modeId_key" ON "CervicalQuestionnaireMode"("questionnaireId", "modeId");

-- AddForeignKey
ALTER TABLE "CervicalQuestionnaireMode" ADD CONSTRAINT "CervicalQuestionnaireMode_questionnaireId_fkey" FOREIGN KEY ("questionnaireId") REFERENCES "CervicalQuestionnaire"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalQuestionnaireMode" ADD CONSTRAINT "CervicalQuestionnaireMode_modeId_fkey" FOREIGN KEY ("modeId") REFERENCES "Mode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
