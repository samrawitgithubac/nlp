-- DropForeignKey
ALTER TABLE "CarePlan" DROP CONSTRAINT "CarePlan_gynecHistoryId_fkey";

-- DropForeignKey
ALTER TABLE "ScreeningDetails" DROP CONSTRAINT "ScreeningDetails_gynecHistoryId_fkey";

-- DropForeignKey
ALTER TABLE "ScreeningResult" DROP CONSTRAINT "ScreeningResult_gynecHistoryId_fkey";

-- AddForeignKey
ALTER TABLE "ScreeningDetails" ADD CONSTRAINT "ScreeningDetails_gynecHistoryId_fkey" FOREIGN KEY ("gynecHistoryId") REFERENCES "GynecologicHistory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScreeningResult" ADD CONSTRAINT "ScreeningResult_gynecHistoryId_fkey" FOREIGN KEY ("gynecHistoryId") REFERENCES "GynecologicHistory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarePlan" ADD CONSTRAINT "CarePlan_gynecHistoryId_fkey" FOREIGN KEY ("gynecHistoryId") REFERENCES "GynecologicHistory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
