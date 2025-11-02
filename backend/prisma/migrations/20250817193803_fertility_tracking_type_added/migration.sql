-- DropForeignKey
ALTER TABLE "UserMode" DROP CONSTRAINT "UserMode_modeId_fkey";

-- DropForeignKey
ALTER TABLE "UserMode" DROP CONSTRAINT "UserMode_userId_fkey";

-- CreateTable
CREATE TABLE "FertilityTrackingType" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "FertilityTrackingType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserFertilityTrackingType" (
    "userId" TEXT NOT NULL,
    "methodId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "FertilityTrackingType_name_key" ON "FertilityTrackingType"("name");

-- CreateIndex
CREATE UNIQUE INDEX "UserFertilityTrackingType_userId_key" ON "UserFertilityTrackingType"("userId");

-- AddForeignKey
ALTER TABLE "UserMode" ADD CONSTRAINT "UserMode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMode" ADD CONSTRAINT "UserMode_modeId_fkey" FOREIGN KEY ("modeId") REFERENCES "Mode"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserFertilityTrackingType" ADD CONSTRAINT "UserFertilityTrackingType_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserFertilityTrackingType" ADD CONSTRAINT "UserFertilityTrackingType_methodId_fkey" FOREIGN KEY ("methodId") REFERENCES "FertilityTrackingType"("id") ON DELETE CASCADE ON UPDATE CASCADE;
