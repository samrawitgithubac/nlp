/*
  Warnings:

  - A unique constraint covering the columns `[questionId,code]` on the table `OnboardingAnswerOption` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,questionId]` on the table `UserOnboardingAnswer` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "OnboardingAnswerOption_questionId_code_key" ON "OnboardingAnswerOption"("questionId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "UserOnboardingAnswer_userId_questionId_key" ON "UserOnboardingAnswer"("userId", "questionId");
