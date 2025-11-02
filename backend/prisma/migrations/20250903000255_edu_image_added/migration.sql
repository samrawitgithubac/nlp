-- CreateTable
CREATE TABLE "EduImage" (
    "id" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "mimeType" TEXT NOT NULL,
    "eduContentId" TEXT,
    "eduSubTopicId" TEXT,
    "eduParagraphId" TEXT,

    CONSTRAINT "EduImage_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "EduImage" ADD CONSTRAINT "EduImage_eduContentId_fkey" FOREIGN KEY ("eduContentId") REFERENCES "EducationalContent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EduImage" ADD CONSTRAINT "EduImage_eduSubTopicId_fkey" FOREIGN KEY ("eduSubTopicId") REFERENCES "EduSubTopic"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EduImage" ADD CONSTRAINT "EduImage_eduParagraphId_fkey" FOREIGN KEY ("eduParagraphId") REFERENCES "Paragraph"("id") ON DELETE CASCADE ON UPDATE CASCADE;
