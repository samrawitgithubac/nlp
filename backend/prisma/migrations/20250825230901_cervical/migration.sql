-- CreateEnum
CREATE TYPE "CervicalRequestStatus" AS ENUM ('ACCEPTED', 'REJECTED');

-- CreateTable
CREATE TABLE "CervicalRequest" (
    "id" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CervicalRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CervicalPatientDoctorRelation" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CervicalPatientDoctorRelation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CervicalPatientInfo" (
    "id" TEXT NOT NULL,
    "recordNo" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "dob" TIMESTAMP(3) NOT NULL,
    "phoneNo" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "doctorId" TEXT,

    CONSTRAINT "CervicalPatientInfo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CervicalRequest_senderId_receiverId_key" ON "CervicalRequest"("senderId", "receiverId");

-- CreateIndex
CREATE UNIQUE INDEX "CervicalPatientDoctorRelation_patientId_doctorId_key" ON "CervicalPatientDoctorRelation"("patientId", "doctorId");

-- CreateIndex
CREATE UNIQUE INDEX "CervicalPatientInfo_patientId_doctorId_key" ON "CervicalPatientInfo"("patientId", "doctorId");

-- AddForeignKey
ALTER TABLE "CervicalRequest" ADD CONSTRAINT "CervicalRequest_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalRequest" ADD CONSTRAINT "CervicalRequest_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalPatientDoctorRelation" ADD CONSTRAINT "CervicalPatientDoctorRelation_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalPatientDoctorRelation" ADD CONSTRAINT "CervicalPatientDoctorRelation_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalPatientInfo" ADD CONSTRAINT "CervicalPatientInfo_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CervicalPatientInfo" ADD CONSTRAINT "CervicalPatientInfo_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
