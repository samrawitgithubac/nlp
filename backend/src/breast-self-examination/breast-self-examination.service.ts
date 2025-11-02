import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateBreastSelfExaminationRequestDTO,
  ObservationDTO,
  UpdateBreastSelfExaminationRequestDTO,
  UpdateObservationDTO,
} from './dto';
import { connect } from 'http2';

@Injectable()
export class BreastSelfExaminationService {
  constructor(private prisma: PrismaService) { }

  async getBreastSelfExaminations(userId: string) {
    try {
      const exams = await this.prisma.breastSelfExamination.findMany({
        where: { userId },
        include: {
          observations: {
            include: {
              method: true,
              symptom: true,
            },
          },
        },
      });

      if (!exams || exams.length === 0) {
        return new NotFoundException('No examinations found.');
      }

      return exams;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getBreastSelfExaminationById(userId: string, examId: string) {
    try {
      const exam = await this.prisma.breastSelfExamination.findFirst({
        where: {
          breastSelfExamId: examId,
          userId,
        },
        include: {
          observations: {
            include: {
              method: true,
              symptom: true,
            },
          },
        },
      });

      if (!exam) {
        return new NotFoundException('Examination not found.');
      }

      return exam;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createBreastSelfExamination(
    userId: string,
    dto: CreateBreastSelfExaminationRequestDTO,
  ) {
    try {
      // Check for existing exam on same date
      const existing = await this.prisma.breastSelfExamination.findFirst({
        where: {
          userId,
          examDate: new Date(dto.examDate),
        },
      });

      if (existing) {
        return new ForbiddenException('Examination for this date already exists. Use update instead.');
      }

      // Create exam and nested observations
      const createdExam = await this.prisma.breastSelfExamination.create({
        data: {
          userId,
          examDate: new Date(dto.examDate),
          notes: dto.notes,
          observations: {
            create: dto.observations.map((obs) => ({
              method: { connect: { name: obs.method } },
              symptom: { connect: { name: obs.symptom } },
              isObserved: obs.isObserved,
              note: obs.note,
            })),
          },
        },
        include: {
          observations: {
            include: {
              method: true,
              symptom: true,
            },
          },
        },
      });

      return createdExam;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateBreastSelfExamination(
    userId: string,
    examId: string,
    dto: UpdateBreastSelfExaminationRequestDTO,
  ) {
    try {
      const existing = await this.prisma.breastSelfExamination.findFirst({
        where: {
          breastSelfExamId: examId,
          userId,
        },
        include: {
          observations: true,
        },
      });

      if (!existing) {
        return new NotFoundException('Examination not found.');
      }

      // Check if exam date is being updated and if an exam already exists for that date
      if (dto.examDate) {
        const existingOnDate = await this.prisma.breastSelfExamination.findFirst({
          where: {
            examDate: new Date(dto.examDate),
            userId,
          }
        });
        if (existingOnDate && existingOnDate.breastSelfExamId !== examId) {
          return new ForbiddenException('Examination for this date already exists.');
        }
      }
      // Update core examination data
      const updated = await this.prisma.breastSelfExamination.update({
        where: { breastSelfExamId: examId },
        data: {
          examDate: dto.examDate ? new Date(dto.examDate) : undefined,
          notes: dto.notes,
        },
      });

      return updated;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async addBreastSelfExamObservation(userId: string, breastSelfExamId: string, obs: ObservationDTO) {
    try {
      // Check if the examination exists for the user
      const existingExam = await this.prisma.breastSelfExamination.findFirst({
        where: {
          breastSelfExamId: breastSelfExamId,
          userId,
        },
      });
      if (!existingExam) {
        return new NotFoundException(`Examination not found with the provided breastSelfExamId: ${breastSelfExamId}.`);
      }

      // Check if the observation already exists
      const existingObservation = await this.prisma.examinationObservation.findFirst({
        where: {
          breastSelfExamId: breastSelfExamId,
          method: { name: obs.method },
          symptom: { name: obs.symptom },
        },
      });
      if (existingObservation) {
        return new BadRequestException(`Observation already exists for this examination with provide breastSelfExamId: ${breastSelfExamId} , method: ${obs.method} , symptom: ${obs.symptom}. Try updating instead.`);
      }

      // Create the observation
      const createdObservation = await this.prisma.examinationObservation.create({
        data: {
          exam: { connect: { breastSelfExamId: breastSelfExamId } },
          method: { connect: { name: obs.method } },
          symptom: { connect: { name: obs.symptom } },
          isObserved: obs.isObserved,
          note: obs.note,
        },
        include: {
          method: true,
          symptom: true,
        },
      });

      return createdObservation;

    }
    catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateBreastSelfExamObservation(userId: string, breastSelfExamId: string, obsId: string, updateObs: UpdateObservationDTO) {
    try {
      // Check if the examination exists for the user
      const existingExamination = await this.prisma.breastSelfExamination.findUnique({
        where: {
          breastSelfExamId: breastSelfExamId,
          userId: userId,
        }
      })
  
      if (!existingExamination) {
        return new NotFoundException(`Examination not found with the provided breastSelfExamId: ${breastSelfExamId}.`);
      }
  
      // Check if the observation already exists
      const existingObservation = await this.prisma.examinationObservation.findUnique({
        where: {
          id: obsId,
          breastSelfExamId: breastSelfExamId,
        },
      });
      if (!existingObservation) {
        return new NotFoundException(`Observation doesn't exists with the provided id: ${obsId} breastSelfExamId: ${breastSelfExamId}.`);
      }
  
      // Update Observation
      const updateObservation = await this.prisma.examinationObservation.update({
        where: {
          id: obsId,
          breastSelfExamId: breastSelfExamId
        },
        data: {
          method: { connect: { name: updateObs.method } },
          symptom: { connect: { name: updateObs.symptom } },
          isObserved: updateObs.isObserved,
          note: updateObs.note,
        },
        include: {
          method: true,
          symptom: true,
        },
      })

      return updateObservation;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteBreastSelfExamObservation(userId: string, breastSelfExamId: string, obsId: string) { 
    try {
      // Check if the examination exists for the user
      const existingExamination = await this.prisma.breastSelfExamination.findUnique({
        where: {
          breastSelfExamId: breastSelfExamId,
          userId: userId,
        }
      })
  
      if (!existingExamination) {
        return new NotFoundException(`Examination not found with the provided breastSelfExamId: ${breastSelfExamId}.`);
      }
  
      // Check if the observation already exists
      const existingObservation = await this.prisma.examinationObservation.findUnique({
        where: {
          id: obsId,
          breastSelfExamId: breastSelfExamId,
        },
      });
      if (!existingObservation) {
        return new NotFoundException(`Observation doesn't exists with the provided id: ${obsId} breastSelfExamId: ${breastSelfExamId}.`);
      }

      // Delete observation
      return await this.prisma.examinationObservation.delete({
        where: {
          id: obsId,
          breastSelfExamId: breastSelfExamId
        },
        include: {
          method: true,
          symptom: true,
        },
      })
    } catch(error){
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteBreastSelfExamination(userId: string, examId: string) {
    try {
      const existing = await this.prisma.breastSelfExamination.findFirst({
        where: {
          breastSelfExamId: examId,
          userId,
        },
      });

      if (!existing) {
        return new NotFoundException('Examination not found.');
      }

      // Delete child observations first
      await this.prisma.examinationObservation.deleteMany({
        where: {
          breastSelfExamId: examId,
        },
      });

      return await this.prisma.breastSelfExamination.delete({
        where: { breastSelfExamId: examId },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
