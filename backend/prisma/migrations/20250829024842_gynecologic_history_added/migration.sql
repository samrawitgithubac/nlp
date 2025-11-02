/*
  Warnings:

  - A unique constraint covering the columns `[doctorId,recordNo]` on the table `CervicalPatientInfo` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "PurposeOfVisit" AS ENUM ('ROUTINE', 'FOLLOW_UP', 'COMPLAINT');

-- CreateEnum
CREATE TYPE "AbnormalResult" AS ENUM ('ASCUS', 'LSIL', 'HSIL', 'AGC', 'OTHER');

-- CreateEnum
CREATE TYPE "CycleStatus" AS ENUM ('REGULAR', 'IRREGULAR', 'MENOPAUSE', 'PREGNANT');

-- CreateEnum
CREATE TYPE "TestType" AS ENUM ('PAP_SMEAR', 'HPV_DNA', 'VIA', 'CO_TEST', 'OTHER');

-- CreateEnum
CREATE TYPE "SampleSource" AS ENUM ('ENDOCERVICAL', 'ECTOCERVICAL', 'COMBINED', 'OTHER');

-- CreateEnum
CREATE TYPE "CytologyResult" AS ENUM ('NORMAL', 'ABNORMAL', 'UNSATISFACTORY');

-- CreateEnum
CREATE TYPE "CarePlanType" AS ENUM ('ROUTINE', 'REPEAT', 'COLPOSCOPY', 'BIOPSY', 'TREATMENT', 'OTHER');

-- AlterTable
ALTER TABLE "CervicalPatientInfo" ALTER COLUMN "recordNo" DROP NOT NULL,
ALTER COLUMN "phoneNo" DROP NOT NULL,
ALTER COLUMN "address" DROP NOT NULL;

-- CreateTable
CREATE TABLE "GynecologicHistory" (
    "id" TEXT NOT NULL,
    "patientInfoId" TEXT NOT NULL,
    "purposeOfVisit" "PurposeOfVisit" NOT NULL,
    "patientComplaint" TEXT,
    "previousPapDate" TIMESTAMP(3),
    "abnormalResult" "AbnormalResult",
    "abnormalOther" TEXT,
    "previousHPV" BOOLEAN,
    "hpvResult" TEXT,
    "lmp" TIMESTAMP(3),
    "cycleStatus" "CycleStatus",
    "pregnantWeeks" INTEGER,
    "gravida" INTEGER,
    "para" INTEGER,
    "sab" BOOLEAN,
    "tab" BOOLEAN,
    "ageFirstBirth" INTEGER,
    "ageFirstIntercourse" INTEGER,
    "numberPartners" INTEGER,
    "postcoitalBleeding" BOOLEAN,
    "dyspareunia" BOOLEAN,
    "contraceptiveUse" BOOLEAN,
    "contraceptiveType" TEXT,
    "smoking" BOOLEAN,
    "packsPerDay" INTEGER,
    "smokingYears" INTEGER,
    "immunosuppressed" BOOLEAN,
    "immunoDetails" TEXT,
    "familyHxCancer" TEXT,
    "personalHxCancer" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GynecologicHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScreeningDetails" (
    "id" TEXT NOT NULL,
    "gynecHistoryId" TEXT NOT NULL,
    "testType" "TestType" NOT NULL,
    "sampleSource" "SampleSource" NOT NULL,
    "procedure" TEXT,

    CONSTRAINT "ScreeningDetails_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScreeningResult" (
    "id" TEXT NOT NULL,
    "gynecHistoryId" TEXT NOT NULL,
    "resultDate" TIMESTAMP(3),
    "cytology" "CytologyResult" NOT NULL,
    "abnormalType" "AbnormalResult",
    "abnormalOther" TEXT,
    "hpvPositive" BOOLEAN,
    "hpvType" TEXT,
    "comments" TEXT,

    CONSTRAINT "ScreeningResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarePlan" (
    "id" TEXT NOT NULL,
    "gynecHistoryId" TEXT NOT NULL,
    "planType" "CarePlanType" NOT NULL,
    "repeatMonths" INTEGER,
    "colposcopyDate" TIMESTAMP(3),
    "biopsyDate" TIMESTAMP(3),
    "treatment" TEXT,
    "other" TEXT,

    CONSTRAINT "CarePlan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ScreeningDetails_gynecHistoryId_key" ON "ScreeningDetails"("gynecHistoryId");

-- CreateIndex
CREATE UNIQUE INDEX "ScreeningResult_gynecHistoryId_key" ON "ScreeningResult"("gynecHistoryId");

-- CreateIndex
CREATE UNIQUE INDEX "CarePlan_gynecHistoryId_key" ON "CarePlan"("gynecHistoryId");

-- CreateIndex
CREATE UNIQUE INDEX "CervicalPatientInfo_doctorId_recordNo_key" ON "CervicalPatientInfo"("doctorId", "recordNo");

-- AddForeignKey
ALTER TABLE "GynecologicHistory" ADD CONSTRAINT "GynecologicHistory_patientInfoId_fkey" FOREIGN KEY ("patientInfoId") REFERENCES "CervicalPatientInfo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScreeningDetails" ADD CONSTRAINT "ScreeningDetails_gynecHistoryId_fkey" FOREIGN KEY ("gynecHistoryId") REFERENCES "GynecologicHistory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScreeningResult" ADD CONSTRAINT "ScreeningResult_gynecHistoryId_fkey" FOREIGN KEY ("gynecHistoryId") REFERENCES "GynecologicHistory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarePlan" ADD CONSTRAINT "CarePlan_gynecHistoryId_fkey" FOREIGN KEY ("gynecHistoryId") REFERENCES "GynecologicHistory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
