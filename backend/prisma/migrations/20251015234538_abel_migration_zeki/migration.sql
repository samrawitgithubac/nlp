/*
  Warnings:

  - You are about to drop the column `maritalStatusId` on the `users` table. All the data in the column will be lost.
  - Added the required column `availabilityId` to the `MedicalCounseling` table without a default value. This is not possible if the table is not empty.
  - Added the required column `medicalStaffId` to the `MedicalCounseling` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "DifficultyLevel" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateEnum
CREATE TYPE "MammogramType" AS ENUM ('SCREENING', 'DIAGNOSTIC');

-- AlterTable
ALTER TABLE "MedicalCounseling" ADD COLUMN     "availabilityId" INTEGER NOT NULL,
ADD COLUMN     "medicalStaffId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Service" ADD COLUMN     "institutionId" TEXT;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "maritalStatusId";

-- CreateTable
CREATE TABLE "QuizQuestion" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "difficulty" "DifficultyLevel" NOT NULL DEFAULT 'EASY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuizQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizAnswer" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "questionId" INTEGER NOT NULL,

    CONSTRAINT "QuizAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizScore" (
    "id" SERIAL NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "lastPlayed" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "QuizScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizProgress" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "currentLevel" "DifficultyLevel" NOT NULL DEFAULT 'EASY',
    "easyScore" INTEGER NOT NULL DEFAULT 0,
    "mediumScore" INTEGER NOT NULL DEFAULT 0,
    "hardScore" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuizProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Puzzle" (
    "id" SERIAL NOT NULL,
    "description" TEXT,
    "difficulty" "DifficultyLevel" NOT NULL,
    "solution" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Puzzle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PuzzleProgress" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "currentLevel" "DifficultyLevel" NOT NULL DEFAULT 'EASY',
    "easyScore" INTEGER NOT NULL DEFAULT 0,
    "mediumScore" INTEGER NOT NULL DEFAULT 0,
    "hardScore" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PuzzleProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PuzzleScore" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "totalScore" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PuzzleScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentData" (
    "paymentId" SERIAL NOT NULL,
    "tx_ref" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "note" TEXT NOT NULL,
    "Amount" DOUBLE PRECISION NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "PaymentData_pkey" PRIMARY KEY ("paymentId")
);

-- CreateTable
CREATE TABLE "donation_transactions" (
    "id" SERIAL NOT NULL,
    "donorId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "note" TEXT,
    "txRef" TEXT NOT NULL,

    CONSTRAINT "donation_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MammogramTest" (
    "id" SERIAL NOT NULL,
    "patientId" TEXT NOT NULL,
    "radiologistId" TEXT NOT NULL,
    "primaryCareProvider" TEXT,
    "examinationDate" DATE NOT NULL,
    "facilityName" TEXT,
    "mammogramType" "MammogramType" NOT NULL,
    "breastDensity" TEXT,
    "masses" TEXT,
    "calcifications" TEXT,
    "architecturalDistortion" TEXT,
    "asymmetry" TEXT,
    "lymphNodes" TEXT,
    "skinNippleEvaluation" TEXT,
    "implantEvaluation" TEXT,
    "comparisonPreviousExams" TEXT,
    "imageQuality" TEXT,
    "otherFindings" TEXT,
    "biRadsCategory" TEXT NOT NULL,
    "radiologistImpression" TEXT NOT NULL,
    "recommendations" TEXT,
    "patientComments" TEXT,
    "otherObservations" TEXT,
    "nextMammogramDate" DATE,
    "additionalTests" TEXT,
    "nextAppointment" DATE,
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MammogramTest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatientConsent" (
    "id" SERIAL NOT NULL,
    "patientId" TEXT NOT NULL,
    "consentType" TEXT NOT NULL,
    "granted" BOOLEAN NOT NULL DEFAULT false,
    "grantedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatientConsent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PatientRadiologist" (
    "id" SERIAL NOT NULL,
    "patientId" TEXT NOT NULL,
    "radiologistId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PatientRadiologist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MedicalStaffAvailability" (
    "id" SERIAL NOT NULL,
    "medicalStaffId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "isBooked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MedicalStaffAvailability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LanguageOption" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LanguageOption_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "QuizAnswer_questionId_text_key" ON "QuizAnswer"("questionId", "text");

-- CreateIndex
CREATE UNIQUE INDEX "QuizScore_userId_key" ON "QuizScore"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "QuizProgress_userId_key" ON "QuizProgress"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PuzzleProgress_userId_key" ON "PuzzleProgress"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PuzzleScore_userId_key" ON "PuzzleScore"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentData_tx_ref_key" ON "PaymentData"("tx_ref");

-- CreateIndex
CREATE UNIQUE INDEX "donation_transactions_txRef_key" ON "donation_transactions"("txRef");

-- CreateIndex
CREATE UNIQUE INDEX "PatientRadiologist_patientId_radiologistId_key" ON "PatientRadiologist"("patientId", "radiologistId");

-- CreateIndex
CREATE UNIQUE INDEX "LanguageOption_name_key" ON "LanguageOption"("name");

-- AddForeignKey
ALTER TABLE "QuizAnswer" ADD CONSTRAINT "QuizAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "QuizQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizScore" ADD CONSTRAINT "QuizScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizProgress" ADD CONSTRAINT "QuizProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PuzzleProgress" ADD CONSTRAINT "PuzzleProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PuzzleScore" ADD CONSTRAINT "PuzzleScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalCounseling" ADD CONSTRAINT "MedicalCounseling_availabilityId_fkey" FOREIGN KEY ("availabilityId") REFERENCES "MedicalStaffAvailability"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalCounseling" ADD CONSTRAINT "MedicalCounseling_medicalStaffId_fkey" FOREIGN KEY ("medicalStaffId") REFERENCES "MedicalStaff"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Service" ADD CONSTRAINT "Service_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentData" ADD CONSTRAINT "PaymentData_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "donation_transactions" ADD CONSTRAINT "donation_transactions_donorId_fkey" FOREIGN KEY ("donorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MammogramTest" ADD CONSTRAINT "MammogramTest_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MammogramTest" ADD CONSTRAINT "MammogramTest_radiologistId_fkey" FOREIGN KEY ("radiologistId") REFERENCES "MedicalStaff"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientConsent" ADD CONSTRAINT "PatientConsent_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientRadiologist" ADD CONSTRAINT "PatientRadiologist_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PatientRadiologist" ADD CONSTRAINT "PatientRadiologist_radiologistId_fkey" FOREIGN KEY ("radiologistId") REFERENCES "MedicalStaff"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalStaffAvailability" ADD CONSTRAINT "MedicalStaffAvailability_medicalStaffId_fkey" FOREIGN KEY ("medicalStaffId") REFERENCES "MedicalStaff"("id") ON DELETE CASCADE ON UPDATE CASCADE;
