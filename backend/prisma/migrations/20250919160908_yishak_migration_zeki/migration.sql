-- CreateEnum
CREATE TYPE "QuestionCategory" AS ENUM ('CycleRegularity', 'AppUsage', 'LifeStage', 'Relationship', 'Fertility', 'Symptoms', 'DashboardPreferences', 'Reminders', 'LocationServices', 'GroupChallenges', 'AdsGamification', 'ContentTone', 'StressManagement', 'MenstrualHealth', 'Contraception', 'SocialInteraction', 'DietaryPreferences', 'TechComfort', 'Exercise', 'Other');

-- AlterTable
ALTER TABLE "Paragraph" ADD COLUMN     "subtopicSubtopicId" INTEGER;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "ageGroup" TEXT,
ADD COLUMN     "dateOfBirth" DATE;

-- CreateTable
CREATE TABLE "OnboardingAnswerOption" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "value" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OnboardingAnswerOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserOnboardingAnswer" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserOnboardingAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OnboardingQuestion" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "category" "QuestionCategory" NOT NULL,
    "ageGroup" TEXT,
    "maritalStatusId" TEXT,
    "sexId" TEXT,
    "isCritical" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userModeUserId" TEXT NOT NULL,
    "userModeModeId" TEXT NOT NULL,

    CONSTRAINT "OnboardingQuestion_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Paragraph" ADD CONSTRAINT "Paragraph_subtopicSubtopicId_fkey" FOREIGN KEY ("subtopicSubtopicId") REFERENCES "Subtopic"("subtopicId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnboardingAnswerOption" ADD CONSTRAINT "OnboardingAnswerOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "OnboardingQuestion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserOnboardingAnswer" ADD CONSTRAINT "UserOnboardingAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserOnboardingAnswer" ADD CONSTRAINT "UserOnboardingAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "OnboardingQuestion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnboardingQuestion" ADD CONSTRAINT "OnboardingQuestion_userModeUserId_userModeModeId_fkey" FOREIGN KEY ("userModeUserId", "userModeModeId") REFERENCES "UserMode"("userId", "modeId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnboardingQuestion" ADD CONSTRAINT "OnboardingQuestion_maritalStatusId_fkey" FOREIGN KEY ("maritalStatusId") REFERENCES "MaritalStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnboardingQuestion" ADD CONSTRAINT "OnboardingQuestion_sexId_fkey" FOREIGN KEY ("sexId") REFERENCES "Sex"("id") ON DELETE SET NULL ON UPDATE CASCADE;
