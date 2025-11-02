import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMammogramTestDto } from './dto/create-mammogram-test.dto';
import { AddImageUrlDto } from './dto/add-image-url.dto';


@Injectable()
export class MammogramTestService {
  constructor(private prisma: PrismaService) {}

  async createMammogramTest(radiologistUserId: string, dto: CreateMammogramTestDto) {
    // Verify radiologist is a valid MedicalStaff with Radiologist profession
    const radiologist = await this.prisma.medicalStaff.findFirst({
      where: {
        userId: radiologistUserId,
        profession: { name: 'radiologist' },
      },
      include: { user: { include: { role: true } } },
    });
    if (!radiologist || radiologist.user.role.type !== 'medicalStaff') {
      throw new HttpException('Only radiologists can create mammogram tests', HttpStatus.FORBIDDEN);
    }

    // Check patient-radiologist association
    const association = await this.prisma.patientRadiologist.findUnique({
      where: {
        patientId_radiologistId: { patientId: dto.patientId, radiologistId: radiologist.id },
      },
    });
    if (!association) {
      throw new HttpException('Patient not assigned to this radiologist', HttpStatus.FORBIDDEN);
    }

    // Validate examination date is within current year
    const examDate = new Date(dto.examinationDate);
    const currentYear = new Date().getFullYear();
    if (examDate.getFullYear() !== currentYear) {
      throw new HttpException('Examination date must be within the current year', HttpStatus.BAD_REQUEST);
    }

    // Check for existing test in the current year
    const existingTest = await this.prisma.mammogramTest.findFirst({
      where: {
        patientId: dto.patientId,
        examinationDate: {
          gte: new Date(currentYear, 0, 1),
          lte: new Date(currentYear, 11, 31),
        },
      },
    });
    if (existingTest) {
      throw new HttpException('Annual mammogram test already submitted for this year', HttpStatus.CONFLICT);
    }

    // Create mammogram test
    return this.prisma.mammogramTest.create({
      data: {
        patientId: dto.patientId,
        radiologistId: radiologist.id,
        primaryCareProvider: dto.primaryCareProvider,
        examinationDate: examDate,
        facilityName: dto.facilityName,
        mammogramType: dto.mammogramType,
        breastDensity: dto.breastDensity,
        masses: dto.masses,
        calcifications: dto.calcifications,
        architecturalDistortion: dto.architecturalDistortion,
        asymmetry: dto.asymmetry,
        lymphNodes: dto.lymphNodes,
        skinNippleEvaluation: dto.skinNippleEvaluation,
        implantEvaluation: dto.implantEvaluation,
        comparisonPreviousExams: dto.comparisonPreviousExams,
        imageQuality: dto.imageQuality,
        otherFindings: dto.otherFindings,
        biRadsCategory: dto.biRadsCategory,
        radiologistImpression: dto.radiologistImpression,
        recommendations: dto.recommendations,
        patientComments: dto.patientComments,
        otherObservations: dto.otherObservations,
        nextMammogramDate: dto.nextMammogramDate ? new Date(dto.nextMammogramDate) : null,
        additionalTests: dto.additionalTests,
        nextAppointment: dto.nextAppointment ? new Date(dto.nextAppointment) : null,
      },
    });
  }

  async getLatestMammogramTest(patientId: string, userId: string, userRole: string) {
    // Patients can only view their own records; radiologists can view their assigned patients
    if (userRole === 'user' && userId !== patientId) {
      throw new HttpException('Patients can only view their own records', HttpStatus.FORBIDDEN);
    }
    if (userRole === 'medicalStaff') {
      const radiologist = await this.prisma.medicalStaff.findFirst({
        where: { userId: userId, profession: { name: 'radiologist' } },
      });
      if (!radiologist) {
        throw new HttpException('Only radiologists can access patient records', HttpStatus.FORBIDDEN);
      }
      const association = await this.prisma.patientRadiologist.findUnique({
        where: {
          patientId_radiologistId: { patientId, radiologistId: radiologist.id },
        },
      });
      if (!association) {
        throw new HttpException('Patient not assigned to this radiologist', HttpStatus.FORBIDDEN);
      }
    }

    const test = await this.prisma.mammogramTest.findFirst({
      where: { patientId },
      orderBy: { examinationDate: 'desc' },
    });
    if (!test) {
      throw new HttpException('No mammogram test found for this patient', HttpStatus.NOT_FOUND);
    }
    return test;
  }

  async updateMammogramTest(testId: number, radiologistUserId: string, dto: CreateMammogramTestDto) {
    // Verify radiologist
    const radiologist = await this.prisma.medicalStaff.findFirst({
      where: { userId: radiologistUserId, profession: { name: 'radiologist' } },
    });
    if (!radiologist) {
      throw new HttpException('Only radiologists can update mammogram tests', HttpStatus.FORBIDDEN);
    }

    // Check if test exists and belongs to radiologist
    const test = await this.prisma.mammogramTest.findUnique({
      where: { id: testId },
    });
    if (!test || test.radiologistId !== radiologist.id) {
      throw new HttpException('Test not found or not authorized', HttpStatus.FORBIDDEN);
    }

    // Check if update is within 24 hours
    const now = new Date();
    const createdAt = new Date(test.createdAt);
    const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
    if (hoursDiff > 24) {
      throw new HttpException('Updates only allowed within 24 hours of creation', HttpStatus.FORBIDDEN);
    }

    // Validate examination date is within current year
    const examDate = new Date(dto.examinationDate);
    const currentYear = new Date().getFullYear();
    if (examDate.getFullYear() !== currentYear) {
      throw new HttpException('Examination date must be within the current year', HttpStatus.BAD_REQUEST);
    }

    return this.prisma.mammogramTest.update({
      where: { id: testId },
      data: {
        patientId: dto.patientId,
        primaryCareProvider: dto.primaryCareProvider,
        examinationDate: examDate,
        facilityName: dto.facilityName,
        mammogramType: dto.mammogramType,
        breastDensity: dto.breastDensity,
        masses: dto.masses,
        calcifications: dto.calcifications,
        architecturalDistortion: dto.architecturalDistortion,
        asymmetry: dto.asymmetry,
        lymphNodes: dto.lymphNodes,
        skinNippleEvaluation: dto.skinNippleEvaluation,
        implantEvaluation: dto.implantEvaluation,
        comparisonPreviousExams: dto.comparisonPreviousExams,
        imageQuality: dto.imageQuality,
        otherFindings: dto.otherFindings,
        biRadsCategory: dto.biRadsCategory,
        radiologistImpression: dto.radiologistImpression,
        recommendations: dto.recommendations,
        patientComments: dto.patientComments,
        otherObservations: dto.otherObservations,
        nextMammogramDate: dto.nextMammogramDate ? new Date(dto.nextMammogramDate) : null,
        additionalTests: dto.additionalTests,
        nextAppointment: dto.nextAppointment ? new Date(dto.nextAppointment) : null,
      },
    });
  }

  async assignRadiologist(patientId: string, radiologistId: string, assignerId: string) {
    // Verify assigner role
    const assigner = await this.prisma.user.findUnique({
      where: { id: assignerId },
      include: { role: true, MedicalStaff: { include: { profession: true } } },
    });
    if (!assigner || !['user', 'medicalStaff', 'admin'].includes(assigner.role.type)) {
      throw new HttpException('Only users, medical staff, or admins can assign radiologists', HttpStatus.FORBIDDEN);
    }

    // Verify radiologist is valid
    const radiologist = await this.prisma.medicalStaff.findUnique({
      where: { id: radiologistId },
      include: { profession: true },
    });
    if (!radiologist || radiologist.profession.name !== 'radiologist') {
      throw new HttpException('Invalid radiologist', HttpStatus.BAD_REQUEST);
    }

    // Verify patient exists and has role 'user'
    const patient = await this.prisma.user.findUnique({
      where: { id: patientId },
      include: { role: true },
    });
    if (!patient || patient.role.type !== 'user') {
      throw new HttpException('Invalid patient', HttpStatus.BAD_REQUEST);
    }

    // Check patient consent for radiologist assignment
    const consent = await this.prisma.patientConsent.findFirst({
      where: {
        patientId,
        consentType: 'RADIOLOGIST_ASSIGNMENT',
        granted: true,
        revokedAt: null,
      },
    });
    if (!consent) {
      throw new HttpException('Patient has not consented to radiologist assignment', HttpStatus.FORBIDDEN);
    }

    // Role-based restrictions
    if (assigner.role.type === 'user') {
      // Users can only assign radiologists to themselves
      if (assigner.id !== patientId) {
        throw new HttpException('Users can only assign radiologists to themselves', HttpStatus.FORBIDDEN);
      }
    } else if (assigner.role.type === 'medicalStaff') {
      // Radiologists can only assign themselves to patients
      if (!assigner.MedicalStaff || assigner.MedicalStaff.profession.name !== 'radiologist' || assigner.MedicalStaff.id !== radiologistId) {
        throw new HttpException('Radiologists can only assign themselves to patients', HttpStatus.FORBIDDEN);
      }
    }
    // Admins can assign any radiologist to any patient (with consent)

    // Check if association already exists
    const existingAssociation = await this.prisma.patientRadiologist.findUnique({
      where: {
        patientId_radiologistId: { patientId, radiologistId },
      },
    });
    if (existingAssociation) {
      throw new HttpException('Radiologist already assigned to this patient', HttpStatus.CONFLICT);
    }

    return this.prisma.patientRadiologist.create({
      data: {
        patientId,
        radiologistId,
      },
    });
  }

  async manageConsent(patientId: string, consentType: string, granted: boolean) {
    if (consentType !== 'RADIOLOGIST_ASSIGNMENT') {
      throw new HttpException('Invalid consent type', HttpStatus.BAD_REQUEST);
    }

    const existingConsent = await this.prisma.patientConsent.findFirst({
      where: { patientId, consentType },
    });

    if (existingConsent) {
      return this.prisma.patientConsent.update({
        where: { id: existingConsent.id },
        data: {
          granted,
          grantedAt: granted ? new Date() : null,
          revokedAt: granted ? null : new Date(),
          updatedAt: new Date(),
        },
      });
    }

    return this.prisma.patientConsent.create({
      data: {
        patientId,
        consentType,
        granted,
        grantedAt: granted ? new Date() : null,
        revokedAt: granted ? null : new Date(),
      },
    });
  }

  async getAvailableRadiologists() {
    return this.prisma.medicalStaff.findMany({
      where: {
        profession: { name: 'radiologist' },
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }
  async addImageUrl(testId: number, patientId: string, imageUrl: string) {
    const test = await this.prisma.mammogramTest.findUnique({
      where: { id: testId },
    });

    if (!test) {
      throw new HttpException('Test not found', HttpStatus.NOT_FOUND);
    }

    if (test.patientId !== patientId) {
      throw new HttpException('You can only add image URLs to your own tests', HttpStatus.FORBIDDEN);
    }

    return this.prisma.mammogramTest.update({
      where: { id: testId },
      data: { imageUrl },
    });
  }
}