-- DropForeignKey
ALTER TABLE "public"."institutions" DROP CONSTRAINT "institutions_statusId_fkey";

-- DropForeignKey
ALTER TABLE "public"."institutions" DROP CONSTRAINT "institutions_typeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."users" DROP CONSTRAINT "users_sexId_fkey";

-- AlterTable
ALTER TABLE "institutions" ALTER COLUMN "password" DROP NOT NULL,
ALTER COLUMN "license" DROP NOT NULL,
ALTER COLUMN "typeId" DROP NOT NULL,
ALTER COLUMN "statusId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "sexId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_sexId_fkey" FOREIGN KEY ("sexId") REFERENCES "Sex"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "institutions" ADD CONSTRAINT "institutions_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "InstitutionType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "institutions" ADD CONSTRAINT "institutions_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "ApprovalStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;
