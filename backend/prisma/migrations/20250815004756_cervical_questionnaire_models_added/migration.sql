-- CreateEnum
CREATE TYPE "QuestionnaireAnswerType" AS ENUM ('SINGLE_CHOICE', 'MULTI_CHOICE', 'BOOLEAN', 'NUMBER', 'TEXT', 'DATE');

-- CreateTable
CREATE TABLE "CervicalQuestionnaire" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "code" TEXT NOT NULL,

    CONSTRAINT "CervicalQuestionnaire_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CervicalQuestion" (
    "id" TEXT NOT NULL,
    "questionnaireId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answerType" "QuestionnaireAnswerType" NOT NULL,
    "order" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CervicalQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CervicalAnswerOption" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "code" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CervicalAnswerOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CervicalAnswer" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "selectedOptionId" TEXT,
    "valueText" TEXT,
    "valueNumber" DOUBLE PRECISION,
    "valueBoolean" BOOLEAN,
    "valueDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CervicalAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CervicalQuestionnaire_code_key" ON "CervicalQuestionnaire"("code");

-- CreateIndex
CREATE UNIQUE INDEX "CervicalAnswerOption_questionId_code_key" ON "CervicalAnswerOption"("questionId", "code");

-- AddForeignKey
ALTER TABLE "CervicalQuestion" ADD CONSTRAINT "CervicalQuestion_questionnaireId_fkey" FOREIGN KEY ("questionnaireId") REFERENCES "CervicalQuestionnaire"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalAnswerOption" ADD CONSTRAINT "CervicalAnswerOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "CervicalQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalAnswer" ADD CONSTRAINT "CervicalAnswer_selectedOptionId_fkey" FOREIGN KEY ("selectedOptionId") REFERENCES "CervicalAnswerOption"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalAnswer" ADD CONSTRAINT "CervicalAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalAnswer" ADD CONSTRAINT "CervicalAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "CervicalQuestion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
