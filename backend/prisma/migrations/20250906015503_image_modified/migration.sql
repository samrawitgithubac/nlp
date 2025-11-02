/*
  Warnings:

  - You are about to drop the column `data` on the `EduImage` table. All the data in the column will be lost.
  - Added the required column `url` to the `EduImage` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "EduImage" DROP COLUMN "data",
ADD COLUMN     "url" TEXT NOT NULL;
