-- AlterTable
ALTER TABLE "EduSubTopic" ADD COLUMN     "parentId" TEXT;

-- AddForeignKey
ALTER TABLE "EduSubTopic" ADD CONSTRAINT "EduSubTopic_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "EduSubTopic"("id") ON DELETE CASCADE ON UPDATE CASCADE;
