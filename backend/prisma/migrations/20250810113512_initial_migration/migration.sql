-- CreateEnum
CREATE TYPE "MealCategory" AS ENUM ('breakfast', 'lunch', 'dinner', 'snack');

-- CreateEnum
CREATE TYPE "ProtectionType" AS ENUM ('none', 'condom', 'pill', 'other');

-- CreateEnum
CREATE TYPE "ContraceptiveType" AS ENUM ('Pill', 'Patch', 'Injection', 'IUD', 'Other');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "email" TEXT,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "password" TEXT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phoneNo" TEXT,
    "phoneNoVerified" BOOLEAN NOT NULL DEFAULT false,
    "dateOfBirth" DATE,
    "roleId" TEXT NOT NULL,
    "sexId" TEXT NOT NULL,
    "maritalStatusId" TEXT,
    "religionId" TEXT,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mode" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Mode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserMode" (
    "userId" TEXT NOT NULL,
    "modeId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable
CREATE TABLE "Sex" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "Sex_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaritalStatus" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "MaritalStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Religion" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "Religion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Profession" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Profession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MedicalStaff" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "licenseNumber" TEXT NOT NULL,
    "professionId" TEXT NOT NULL,
    "statusId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MedicalStaff_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstitutionType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "InstitutionType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApprovalStatus" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "ApprovalStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Location" (
    "id" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "zone" TEXT NOT NULL,
    "woreda" TEXT,
    "city" TEXT,
    "kebele" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "institutionId" TEXT NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "institutions" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "email" TEXT,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "phoneNo" TEXT,
    "phoneNoVerified" BOOLEAN NOT NULL DEFAULT false,
    "password" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "typeId" TEXT NOT NULL,
    "statusId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "institutions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailOtp" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "otp" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmailOtp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PhoneNoOtp" (
    "id" TEXT NOT NULL,
    "phoneNo" TEXT NOT NULL,
    "otp" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PhoneNoOtp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccessibilitySettings" (
    "accessibilitySettingId" TEXT NOT NULL,
    "highContrastMode" BOOLEAN NOT NULL DEFAULT false,
    "voiceNarrationEnabled" BOOLEAN NOT NULL DEFAULT false,
    "leftHandedMode" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "AccessibilitySettings_pkey" PRIMARY KEY ("accessibilitySettingId")
);

-- CreateTable
CREATE TABLE "Notification" (
    "notificationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "notificationType" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("notificationId")
);

-- CreateTable
CREATE TABLE "BreastSelfExamination" (
    "breastSelfExamId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "examDate" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BreastSelfExamination_pkey" PRIMARY KEY ("breastSelfExamId")
);

-- CreateTable
CREATE TABLE "ExaminationMethod" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "ExaminationMethod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BreastSelfExamSymptom" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "BreastSelfExamSymptom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExaminationObservation" (
    "id" TEXT NOT NULL,
    "breastSelfExamId" TEXT NOT NULL,
    "methodId" TEXT NOT NULL,
    "symptomId" TEXT NOT NULL,
    "isObserved" BOOLEAN NOT NULL,
    "note" TEXT,

    CONSTRAINT "ExaminationObservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FitnessTracking" (
    "fitnessId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activity" VARCHAR(100) NOT NULL,
    "duration" INTEGER NOT NULL,
    "intensity" INTEGER,
    "caloriesBurned" INTEGER,

    CONSTRAINT "FitnessTracking_pkey" PRIMARY KEY ("fitnessId")
);

-- CreateTable
CREATE TABLE "LifestyleTracking" (
    "lifestyleId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sleepHours" DOUBLE PRECISION,
    "screenTime" INTEGER,
    "meditation" BOOLEAN,
    "smoking" BOOLEAN,
    "alcohol" INTEGER,
    "stressLevel" INTEGER,
    "notes" TEXT,

    CONSTRAINT "LifestyleTracking_pkey" PRIMARY KEY ("lifestyleId")
);

-- CreateTable
CREATE TABLE "NutritionalTracking" (
    "nutritionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "mealType" "MealCategory" NOT NULL,
    "foodItems" TEXT NOT NULL,
    "calories" INTEGER,
    "protein" DOUBLE PRECISION,
    "carbs" DOUBLE PRECISION,
    "fats" DOUBLE PRECISION,
    "waterIntake" DOUBLE PRECISION,
    "notes" TEXT,

    CONSTRAINT "NutritionalTracking_pkey" PRIMARY KEY ("nutritionId")
);

-- CreateTable
CREATE TABLE "SexualActivityTracking" (
    "activityId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "partnerID" INTEGER,
    "protection" "ProtectionType" NOT NULL,
    "satisfaction" INTEGER,
    "notes" TEXT,

    CONSTRAINT "SexualActivityTracking_pkey" PRIMARY KEY ("activityId")
);

-- CreateTable
CREATE TABLE "FirstPeriodDate" (
    "firstPeriodDateId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "date" DATE NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "FirstPeriodDate_pkey" PRIMARY KEY ("firstPeriodDateId")
);

-- CreateTable
CREATE TABLE "StandardDayMethod" (
    "StandardDayId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "firstPeriodDate" DATE NOT NULL,
    "noDays" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "StandardDayMethod_pkey" PRIMARY KEY ("StandardDayId")
);

-- CreateTable
CREATE TABLE "CalendarRythmMethod" (
    "CalendarRythmId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "firstPeriodDate" DATE NOT NULL,
    "shortestNoDays" INTEGER NOT NULL,
    "longestNoDays" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "CalendarRythmMethod_pkey" PRIMARY KEY ("CalendarRythmId")
);

-- CreateTable
CREATE TABLE "TwoDayMethod" (
    "TwoDayId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "date" DATE NOT NULL,
    "cerSecStatus" BOOLEAN NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "TwoDayMethod_pkey" PRIMARY KEY ("TwoDayId")
);

-- CreateTable
CREATE TABLE "OvulationMethod" (
    "ovulationMethodId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "date" DATE NOT NULL,
    "bleedingStatus" BOOLEAN NOT NULL,
    "cerSecStatus" BOOLEAN NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "OvulationMethod_pkey" PRIMARY KEY ("ovulationMethodId")
);

-- CreateTable
CREATE TABLE "BasalBodyTempMethod" (
    "BasalBodyTempId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "date" DATE NOT NULL,
    "temp" DOUBLE PRECISION NOT NULL,
    "tempStatus" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "BasalBodyTempMethod_pkey" PRIMARY KEY ("BasalBodyTempId")
);

-- CreateTable
CREATE TABLE "SymptothermalMethod" (
    "SymptothermalId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "bleedingStatus" BOOLEAN NOT NULL,
    "cerSecStatus" BOOLEAN NOT NULL,
    "temp" DOUBLE PRECISION NOT NULL,
    "tempStatus" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "SymptothermalMethod_pkey" PRIMARY KEY ("SymptothermalId")
);

-- CreateTable
CREATE TABLE "Feedback" (
    "feedbackId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "parentFeedbackId" TEXT,
    "likes" INTEGER DEFAULT 0,
    "comment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("feedbackId")
);

-- CreateTable
CREATE TABLE "FeedbackLike" (
    "likeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "feedbackId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FeedbackLike_pkey" PRIMARY KEY ("likeId")
);

-- CreateTable
CREATE TABLE "MedicalCounseling" (
    "medCounId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MedicalCounseling_pkey" PRIMARY KEY ("medCounId")
);

-- CreateTable
CREATE TABLE "InternalUser" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InternalUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EduMainCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EduMainCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EduSubCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mainCategoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EduSubCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EducationalContent" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "subCategoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EducationalContent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EduSubTopic" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "eduContentId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EduSubTopic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Paragraph" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "eduContentId" TEXT,
    "eduSubTopicId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Paragraph_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContraceptiveReminder" (
    "reminderId" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "contraceptiveType" "ContraceptiveType" NOT NULL,
    "scheduleDate" TIMESTAMP(3) NOT NULL,
    "frequency" VARCHAR(50),
    "notificationEnabled" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContraceptiveReminder_pkey" PRIMARY KEY ("reminderId")
);

-- CreateTable
CREATE TABLE "FertilityTrackingMethod" (
    "methodId" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FertilityTrackingMethod_pkey" PRIMARY KEY ("methodId")
);

-- CreateTable
CREATE TABLE "Topic" (
    "topicId" SERIAL NOT NULL,
    "methodId" INTEGER NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Topic_pkey" PRIMARY KEY ("topicId")
);

-- CreateTable
CREATE TABLE "TopicParagraph" (
    "paragraphId" SERIAL NOT NULL,
    "topicId" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TopicParagraph_pkey" PRIMARY KEY ("paragraphId")
);

-- CreateTable
CREATE TABLE "Subtopic" (
    "subtopicId" SERIAL NOT NULL,
    "topicId" INTEGER NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subtopic_pkey" PRIMARY KEY ("subtopicId")
);

-- CreateTable
CREATE TABLE "SubtopicParagraph" (
    "paragraphId" SERIAL NOT NULL,
    "subtopicId" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubtopicParagraph_pkey" PRIMARY KEY ("paragraphId")
);

-- CreateTable
CREATE TABLE "SymptomCategory" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SymptomCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SymptomType" (
    "id" SERIAL NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SymptomType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SymptomEntry" (
    "id" SERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "symptomTypeId" INTEGER NOT NULL,
    "intensity" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SymptomEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pregnancy" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lnmpDate" TIMESTAMP(3) NOT NULL,
    "edd" TIMESTAMP(3) NOT NULL,
    "ultrasoundOverride" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pregnancy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PregnancyTrimester" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startWeek" INTEGER NOT NULL,
    "endWeek" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PregnancyTrimester_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PregnancySymptom" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "trimesterId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PregnancySymptom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PregnancySymptomLogDate" (
    "id" TEXT NOT NULL,
    "pregnancyId" TEXT NOT NULL,
    "loggedDate" TIMESTAMP(3) NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PregnancySymptomLogDate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PregnancySymptomObservation" (
    "id" TEXT NOT NULL,
    "symptomId" TEXT NOT NULL,
    "severity" INTEGER NOT NULL DEFAULT 0,
    "loggedDateId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PregnancySymptomObservation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_phoneNo_key" ON "users"("phoneNo");

-- CreateIndex
CREATE UNIQUE INDEX "Role_type_key" ON "Role"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Mode_name_key" ON "Mode"("name");

-- CreateIndex
CREATE UNIQUE INDEX "UserMode_userId_modeId_key" ON "UserMode"("userId", "modeId");

-- CreateIndex
CREATE UNIQUE INDEX "Sex_type_key" ON "Sex"("type");

-- CreateIndex
CREATE UNIQUE INDEX "MaritalStatus_type_key" ON "MaritalStatus"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Religion_type_key" ON "Religion"("type");

-- CreateIndex
CREATE UNIQUE INDEX "Profession_name_key" ON "Profession"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MedicalStaff_userId_key" ON "MedicalStaff"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "MedicalStaff_licenseNumber_key" ON "MedicalStaff"("licenseNumber");

-- CreateIndex
CREATE UNIQUE INDEX "InstitutionType_name_key" ON "InstitutionType"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ApprovalStatus_name_key" ON "ApprovalStatus"("name");

-- CreateIndex
CREATE UNIQUE INDEX "institutions_email_key" ON "institutions"("email");

-- CreateIndex
CREATE UNIQUE INDEX "institutions_phoneNo_key" ON "institutions"("phoneNo");

-- CreateIndex
CREATE UNIQUE INDEX "AccessibilitySettings_userId_key" ON "AccessibilitySettings"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ExaminationMethod_name_key" ON "ExaminationMethod"("name");

-- CreateIndex
CREATE UNIQUE INDEX "BreastSelfExamSymptom_name_key" ON "BreastSelfExamSymptom"("name");

-- CreateIndex
CREATE UNIQUE INDEX "ExaminationObservation_methodId_symptomId_breastSelfExamId_key" ON "ExaminationObservation"("methodId", "symptomId", "breastSelfExamId");

-- CreateIndex
CREATE UNIQUE INDEX "InternalUser_email_key" ON "InternalUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "InternalUser_username_key" ON "InternalUser"("username");

-- CreateIndex
CREATE UNIQUE INDEX "EduMainCategory_name_key" ON "EduMainCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "EduSubCategory_name_mainCategoryId_key" ON "EduSubCategory"("name", "mainCategoryId");

-- CreateIndex
CREATE UNIQUE INDEX "SymptomCategory_name_key" ON "SymptomCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "SymptomType_name_key" ON "SymptomType"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PregnancyTrimester_name_key" ON "PregnancyTrimester"("name");

-- CreateIndex
CREATE UNIQUE INDEX "PregnancySymptom_trimesterId_name_key" ON "PregnancySymptom"("trimesterId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "PregnancySymptomLogDate_pregnancyId_loggedDate_key" ON "PregnancySymptomLogDate"("pregnancyId", "loggedDate");

-- CreateIndex
CREATE UNIQUE INDEX "PregnancySymptomObservation_symptomId_loggedDateId_key" ON "PregnancySymptomObservation"("symptomId", "loggedDateId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_sexId_fkey" FOREIGN KEY ("sexId") REFERENCES "Sex"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_maritalStatusId_fkey" FOREIGN KEY ("maritalStatusId") REFERENCES "MaritalStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_religionId_fkey" FOREIGN KEY ("religionId") REFERENCES "Religion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMode" ADD CONSTRAINT "UserMode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMode" ADD CONSTRAINT "UserMode_modeId_fkey" FOREIGN KEY ("modeId") REFERENCES "Mode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalStaff" ADD CONSTRAINT "MedicalStaff_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalStaff" ADD CONSTRAINT "MedicalStaff_professionId_fkey" FOREIGN KEY ("professionId") REFERENCES "Profession"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalStaff" ADD CONSTRAINT "MedicalStaff_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "ApprovalStatus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Location" ADD CONSTRAINT "Location_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "institutions" ADD CONSTRAINT "institutions_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "institutions" ADD CONSTRAINT "institutions_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "InstitutionType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "institutions" ADD CONSTRAINT "institutions_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "ApprovalStatus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccessibilitySettings" ADD CONSTRAINT "AccessibilitySettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BreastSelfExamination" ADD CONSTRAINT "BreastSelfExamination_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExaminationObservation" ADD CONSTRAINT "ExaminationObservation_breastSelfExamId_fkey" FOREIGN KEY ("breastSelfExamId") REFERENCES "BreastSelfExamination"("breastSelfExamId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExaminationObservation" ADD CONSTRAINT "ExaminationObservation_methodId_fkey" FOREIGN KEY ("methodId") REFERENCES "ExaminationMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExaminationObservation" ADD CONSTRAINT "ExaminationObservation_symptomId_fkey" FOREIGN KEY ("symptomId") REFERENCES "BreastSelfExamSymptom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FitnessTracking" ADD CONSTRAINT "FitnessTracking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LifestyleTracking" ADD CONSTRAINT "LifestyleTracking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NutritionalTracking" ADD CONSTRAINT "NutritionalTracking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SexualActivityTracking" ADD CONSTRAINT "SexualActivityTracking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FirstPeriodDate" ADD CONSTRAINT "FirstPeriodDate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StandardDayMethod" ADD CONSTRAINT "StandardDayMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CalendarRythmMethod" ADD CONSTRAINT "CalendarRythmMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TwoDayMethod" ADD CONSTRAINT "TwoDayMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OvulationMethod" ADD CONSTRAINT "OvulationMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BasalBodyTempMethod" ADD CONSTRAINT "BasalBodyTempMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SymptothermalMethod" ADD CONSTRAINT "SymptothermalMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_parentFeedbackId_fkey" FOREIGN KEY ("parentFeedbackId") REFERENCES "Feedback"("feedbackId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackLike" ADD CONSTRAINT "FeedbackLike_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeedbackLike" ADD CONSTRAINT "FeedbackLike_feedbackId_fkey" FOREIGN KEY ("feedbackId") REFERENCES "Feedback"("feedbackId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MedicalCounseling" ADD CONSTRAINT "MedicalCounseling_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InternalUser" ADD CONSTRAINT "InternalUser_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EduSubCategory" ADD CONSTRAINT "EduSubCategory_mainCategoryId_fkey" FOREIGN KEY ("mainCategoryId") REFERENCES "EduMainCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EducationalContent" ADD CONSTRAINT "EducationalContent_subCategoryId_fkey" FOREIGN KEY ("subCategoryId") REFERENCES "EduSubCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EduSubTopic" ADD CONSTRAINT "EduSubTopic_eduContentId_fkey" FOREIGN KEY ("eduContentId") REFERENCES "EducationalContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paragraph" ADD CONSTRAINT "Paragraph_eduContentId_fkey" FOREIGN KEY ("eduContentId") REFERENCES "EducationalContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paragraph" ADD CONSTRAINT "Paragraph_eduSubTopicId_fkey" FOREIGN KEY ("eduSubTopicId") REFERENCES "EduSubTopic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContraceptiveReminder" ADD CONSTRAINT "ContraceptiveReminder_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Topic" ADD CONSTRAINT "Topic_methodId_fkey" FOREIGN KEY ("methodId") REFERENCES "FertilityTrackingMethod"("methodId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TopicParagraph" ADD CONSTRAINT "TopicParagraph_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("topicId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subtopic" ADD CONSTRAINT "Subtopic_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("topicId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubtopicParagraph" ADD CONSTRAINT "SubtopicParagraph_subtopicId_fkey" FOREIGN KEY ("subtopicId") REFERENCES "Subtopic"("subtopicId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SymptomType" ADD CONSTRAINT "SymptomType_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SymptomCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SymptomEntry" ADD CONSTRAINT "SymptomEntry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SymptomEntry" ADD CONSTRAINT "SymptomEntry_symptomTypeId_fkey" FOREIGN KEY ("symptomTypeId") REFERENCES "SymptomType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pregnancy" ADD CONSTRAINT "Pregnancy_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PregnancySymptom" ADD CONSTRAINT "PregnancySymptom_trimesterId_fkey" FOREIGN KEY ("trimesterId") REFERENCES "PregnancyTrimester"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PregnancySymptomLogDate" ADD CONSTRAINT "PregnancySymptomLogDate_pregnancyId_fkey" FOREIGN KEY ("pregnancyId") REFERENCES "Pregnancy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PregnancySymptomObservation" ADD CONSTRAINT "PregnancySymptomObservation_symptomId_fkey" FOREIGN KEY ("symptomId") REFERENCES "PregnancySymptom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PregnancySymptomObservation" ADD CONSTRAINT "PregnancySymptomObservation_loggedDateId_fkey" FOREIGN KEY ("loggedDateId") REFERENCES "PregnancySymptomLogDate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
