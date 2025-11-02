-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('LICENSE', 'CERTIFICATE', 'ID_PROOF', 'OTHER');

-- CreateTable
CREATE TABLE "anonymous_users" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "lastActive" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "anonymous_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anonymous_sessions" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "lastActive" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "anonymous_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anonymous_feedback" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "parentFeedbackId" TEXT,
    "likes" INTEGER DEFAULT 0,
    "comment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anonymous_feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anonymous_quiz_progress" (
    "id" SERIAL NOT NULL,
    "sessionId" TEXT NOT NULL,
    "currentLevel" "DifficultyLevel" NOT NULL DEFAULT 'EASY',
    "easyScore" INTEGER NOT NULL DEFAULT 0,
    "mediumScore" INTEGER NOT NULL DEFAULT 0,
    "hardScore" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anonymous_quiz_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anonymous_quiz_scores" (
    "id" SERIAL NOT NULL,
    "sessionId" TEXT NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "lastPlayed" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "anonymous_quiz_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anonymous_puzzle_progress" (
    "id" SERIAL NOT NULL,
    "sessionId" TEXT NOT NULL,
    "currentLevel" "DifficultyLevel" NOT NULL DEFAULT 'EASY',
    "easyScore" INTEGER NOT NULL DEFAULT 0,
    "mediumScore" INTEGER NOT NULL DEFAULT 0,
    "hardScore" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anonymous_puzzle_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "anonymous_puzzle_scores" (
    "id" SERIAL NOT NULL,
    "sessionId" TEXT NOT NULL,
    "totalScore" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "anonymous_puzzle_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification_documents" (
    "id" TEXT NOT NULL,
    "medicalStaffId" TEXT NOT NULL,
    "documentType" "DocumentType" NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "description" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conversation" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConversationUser" (
    "conversationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "ConversationUser_pkey" PRIMARY KEY ("conversationId","userId")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "senderId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "anonymous_users_sessionId_key" ON "anonymous_users"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "anonymous_sessions_sessionId_key" ON "anonymous_sessions"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "anonymous_quiz_progress_sessionId_key" ON "anonymous_quiz_progress"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "anonymous_quiz_scores_sessionId_key" ON "anonymous_quiz_scores"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "anonymous_puzzle_progress_sessionId_key" ON "anonymous_puzzle_progress"("sessionId");

-- CreateIndex
CREATE UNIQUE INDEX "anonymous_puzzle_scores_sessionId_key" ON "anonymous_puzzle_scores"("sessionId");

-- AddForeignKey
ALTER TABLE "anonymous_feedback" ADD CONSTRAINT "anonymous_feedback_parentFeedbackId_fkey" FOREIGN KEY ("parentFeedbackId") REFERENCES "anonymous_feedback"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anonymous_feedback" ADD CONSTRAINT "anonymous_feedback_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "anonymous_users"("sessionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anonymous_quiz_progress" ADD CONSTRAINT "anonymous_quiz_progress_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "anonymous_users"("sessionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anonymous_quiz_scores" ADD CONSTRAINT "anonymous_quiz_scores_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "anonymous_users"("sessionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anonymous_puzzle_progress" ADD CONSTRAINT "anonymous_puzzle_progress_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "anonymous_users"("sessionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "anonymous_puzzle_scores" ADD CONSTRAINT "anonymous_puzzle_scores_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "anonymous_users"("sessionId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "verification_documents" ADD CONSTRAINT "verification_documents_medicalStaffId_fkey" FOREIGN KEY ("medicalStaffId") REFERENCES "MedicalStaff"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConversationUser" ADD CONSTRAINT "ConversationUser_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConversationUser" ADD CONSTRAINT "ConversationUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
