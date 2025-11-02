-- DropForeignKey
ALTER TABLE "OnboardingAnswerOption" DROP CONSTRAINT "OnboardingAnswerOption_questionId_fkey";

-- DropForeignKey
ALTER TABLE "UserOnboardingAnswer" DROP CONSTRAINT "UserOnboardingAnswer_onboaringAnswerOptionId_fkey";

-- DropForeignKey
ALTER TABLE "UserOnboardingAnswer" DROP CONSTRAINT "UserOnboardingAnswer_questionId_fkey";

-- DropForeignKey
ALTER TABLE "UserOnboardingAnswer" DROP CONSTRAINT "UserOnboardingAnswer_userId_fkey";

-- AddForeignKey
ALTER TABLE "OnboardingAnswerOption" ADD CONSTRAINT "OnboardingAnswerOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "OnboardingQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserOnboardingAnswer" ADD CONSTRAINT "UserOnboardingAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserOnboardingAnswer" ADD CONSTRAINT "UserOnboardingAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "OnboardingQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserOnboardingAnswer" ADD CONSTRAINT "UserOnboardingAnswer_onboaringAnswerOptionId_fkey" FOREIGN KEY ("onboaringAnswerOptionId") REFERENCES "OnboardingAnswerOption"("id") ON DELETE CASCADE ON UPDATE CASCADE;
