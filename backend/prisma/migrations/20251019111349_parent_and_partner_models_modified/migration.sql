-- DropForeignKey
ALTER TABLE "public"."ParentCode" DROP CONSTRAINT "ParentCode_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ParentRelation" DROP CONSTRAINT "ParentRelation_childId_fkey";

-- DropForeignKey
ALTER TABLE "public"."ParentRelation" DROP CONSTRAINT "ParentRelation_parentId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Partner" DROP CONSTRAINT "Partner_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."PartnerCode" DROP CONSTRAINT "PartnerCode_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."PartnerRelation" DROP CONSTRAINT "PartnerRelation_partnerId_fkey";

-- DropForeignKey
ALTER TABLE "public"."PartnerRelation" DROP CONSTRAINT "PartnerRelation_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."children" DROP CONSTRAINT "children_parentId_fkey";

-- AddForeignKey
ALTER TABLE "PartnerCode" ADD CONSTRAINT "PartnerCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerRelation" ADD CONSTRAINT "PartnerRelation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartnerRelation" ADD CONSTRAINT "PartnerRelation_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Partner" ADD CONSTRAINT "Partner_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentCode" ADD CONSTRAINT "ParentCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentRelation" ADD CONSTRAINT "ParentRelation_childId_fkey" FOREIGN KEY ("childId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentRelation" ADD CONSTRAINT "ParentRelation_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "children" ADD CONSTRAINT "children_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
