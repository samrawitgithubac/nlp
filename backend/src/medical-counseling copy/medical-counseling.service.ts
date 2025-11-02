import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { MedicalCounselingDto } from './dto';
import { UpdateMedicalCounselingDto } from './dto/update-medical-counseling.dto';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';

@Injectable()
export class MedicalCounselingService {
  constructor(private prisma: PrismaService) {}

  async getMedicalCounseling(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      const counseling = await this.prisma.medicalCounseling.findMany({
        where: { medicalStaffId: user.MedicalStaff.id },
        include: {
          user: { select: { id: true, firstName: true, lastName: true } },
          medicalStaff: {
            include: {
              user: { select: { firstName: true, lastName: true } },
              profession: true,
            },
          },
        },
        orderBy: { date: 'asc' },
      });

      if (!counseling || counseling.length === 0) {
        throw new NotFoundException(
          'No medical counseling found for this medical staff',
        );
      }

      return counseling;
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async getMedicalCounselingById(userId: string, medCounId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      const counseling = await this.prisma.medicalCounseling.findUnique({
        where: { medCounId, medicalStaffId: user.MedicalStaff.id },
        include: {
          user: { select: { id: true, firstName: true, lastName: true } },
          medicalStaff: {
            include: {
              user: { select: { firstName: true, lastName: true } },
              profession: true,
            },
          },
        },
      });

      if (!counseling) {
        throw new NotFoundException('Medical counseling not found');
      }

      return counseling;
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async createMedicalCounseling(userId: string, dto: MedicalCounselingDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      const patient = await this.prisma.user.findUnique({
        where: { id: dto.userId },
        include: { role: true },
      });
      if (!patient || patient.role.type !== 'user') {
        throw new ForbiddenException('Invalid patient');
      }

      const availability =
        await this.prisma.medicalStaffAvailability.findUnique({
          where: { id: dto.availabilityId },
        });
      if (
        !availability ||
        availability.medicalStaffId !== user.MedicalStaff.id ||
        availability.isBooked
      ) {
        throw new ForbiddenException('Invalid or unavailable slot');
      }
      if (
        availability.date.toISOString().split('T')[0] !== dto.date ||
        availability.startTime !== dto.startTime ||
        availability.endTime !== dto.endTime
      ) {
        throw new ForbiddenException(
          'Appointment details do not match availability',
        );
      }

      return this.prisma.$transaction(async (prisma) => {
        const counseling = await prisma.medicalCounseling.create({
          data: {
            userId: dto.userId,
            medicalStaffId: user.MedicalStaff.id,
            availabilityId: dto.availabilityId,
            date: new Date(dto.date),
            startTime: dto.startTime,
            endTime: dto.endTime,
          },
        });

        await prisma.medicalStaffAvailability.update({
          where: { id: dto.availabilityId },
          data: { isBooked: true },
        });

        return counseling;
      });
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateMedicalCounseling(
    userId: string,
    medCounId: string,
    dto: UpdateMedicalCounselingDto,
  ) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      const counseling = await this.prisma.medicalCounseling.findUnique({
        where: { medCounId, medicalStaffId: user.MedicalStaff.id },
      });
      if (!counseling) {
        throw new NotFoundException('Medical counseling not found');
      }

      const patient = await this.prisma.user.findUnique({
        where: { id: dto.userId },
        include: { role: true },
      });
      if (!patient || patient.role.type !== 'user') {
        throw new ForbiddenException('Invalid patient');
      }

      const availability =
        await this.prisma.medicalStaffAvailability.findUnique({
          where: { id: dto.availabilityId },
        });
      if (
        !availability ||
        availability.medicalStaffId !== user.MedicalStaff.id ||
        availability.isBooked
      ) {
        throw new ForbiddenException('Invalid or unavailable slot');
      }
      if (
        availability.date.toISOString().split('T')[0] !== dto.date ||
        availability.startTime !== dto.startTime ||
        availability.endTime !== dto.endTime
      ) {
        throw new ForbiddenException(
          'Appointment details do not match availability',
        );
      }

      return this.prisma.$transaction(async (prisma) => {
        await prisma.medicalStaffAvailability.update({
          where: { id: counseling.availabilityId },
          data: { isBooked: false },
        });

        const updatedCounseling = await prisma.medicalCounseling.update({
          where: { medCounId },
          data: {
            userId: dto.userId,
            medicalStaffId: user.MedicalStaff.id,
            availabilityId: dto.availabilityId,
            date: new Date(dto.date),
            startTime: dto.startTime,
            endTime: dto.endTime,
          },
        });

        await prisma.medicalStaffAvailability.update({
          where: { id: dto.availabilityId },
          data: { isBooked: true },
        });

        return updatedCounseling;
      });
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteMedicalCounseling(userId: string, medCounId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      const counseling = await this.prisma.medicalCounseling.findUnique({
        where: { medCounId, medicalStaffId: user.MedicalStaff.id },
      });
      if (!counseling) {
        throw new NotFoundException('Medical counseling not found');
      }

      return this.prisma.$transaction(async (prisma) => {
        await prisma.medicalCounseling.delete({
          where: { medCounId },
        });

        await prisma.medicalStaffAvailability.update({
          where: { id: counseling.availabilityId },
          data: { isBooked: false },
        });

        return { message: 'Medical counseling deleted successfully' };
      });
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async createAvailability(userId: string, dto: CreateAvailabilityDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      const availability = await this.prisma.medicalStaffAvailability.create({
        data: {
          medicalStaffId: user.MedicalStaff.id,
          date: new Date(dto.date),
          startTime: dto.startTime,
          endTime: dto.endTime,
          isBooked: false,
        },
      });

      return availability;
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAvailability(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      return this.prisma.medicalStaffAvailability.findMany({
        where: { medicalStaffId: user.MedicalStaff.id },
        orderBy: { date: 'asc' },
      });
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateAvailability(
    userId: string,
    id: number,
    dto: UpdateAvailabilityDto,
  ) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      const availability =
        await this.prisma.medicalStaffAvailability.findUnique({
          where: { id },
        });
      if (
        !availability ||
        availability.medicalStaffId !== user.MedicalStaff.id
      ) {
        throw new NotFoundException('Availability slot not found');
      }
      if (availability.isBooked) {
        throw new ForbiddenException('Cannot update booked slot');
      }

      return this.prisma.medicalStaffAvailability.update({
        where: { id },
        data: {
          date: new Date(dto.date),
          startTime: dto.startTime,
          endTime: dto.endTime,
        },
      });
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteAvailability(userId: string, id: number) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { role: true, MedicalStaff: true },
      });
      if (!user || user.role.type !== 'medicalStaff' || !user.MedicalStaff) {
        throw new ForbiddenException('Invalid medical staff');
      }

      const availability =
        await this.prisma.medicalStaffAvailability.findUnique({
          where: { id },
        });
      if (
        !availability ||
        availability.medicalStaffId !== user.MedicalStaff.id
      ) {
        throw new NotFoundException('Availability slot not found');
      }
      if (availability.isBooked) {
        throw new ForbiddenException('Cannot delete booked slot');
      }

      await this.prisma.medicalStaffAvailability.delete({
        where: { id },
      });

      return { message: 'Availability slot deleted successfully' };
    } catch (error) {
      if (
        error instanceof ForbiddenException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(error.message);
    }
  }
}
