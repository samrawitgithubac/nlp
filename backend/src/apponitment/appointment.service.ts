import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { FilterMedicalStaffDto } from './dto/filter-medical-staff.dto';

@Injectable()
export class AppointmentService {
  constructor(private readonly prisma: PrismaService) {}

  async getAvailableMedicalStaff(dto: FilterMedicalStaffDto) {
    const statusName = dto.status?.trim() || 'approved';
    const where: any = {
      status: { name: statusName },
    };

    if (dto.profession) {
      where.profession = { name: dto.profession };
    }

    if (dto.name) {
      where.user = {
        OR: [
          { firstName: { contains: dto.name, mode: 'insensitive' } },
          { lastName: { contains: dto.name, mode: 'insensitive' } },
        ],
      };
    }

    const now = new Date();
    const startOfToday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );

    return this.prisma.medicalStaff.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true } },
        profession: true,
        availabilities: {
          where: { isBooked: false, date: { gte: startOfToday } },
        },
      },
    });
  }

  async createAppointment(userId: string, dto: CreateAppointmentDto) {
    // Verify user is a normal user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!user || user.role.type !== 'user') {
      throw new HttpException('Invalid user', HttpStatus.FORBIDDEN);
    }

    // Verify medical staff
    const medicalStaff = await this.prisma.medicalStaff.findUnique({
      where: { id: dto.medicalStaffId },
      include: { profession: true, status: true },
    });
    if (!medicalStaff || medicalStaff.status.name !== 'approved') {
      throw new HttpException(
        'Invalid or unapproved medical staff',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Verify availability slot
    const availability = await this.prisma.medicalStaffAvailability.findUnique({
      where: { id: dto.availabilityId },
    });
    if (
      !availability ||
      availability.medicalStaffId !== dto.medicalStaffId ||
      availability.isBooked
    ) {
      throw new HttpException(
        'Invalid or unavailable slot',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (
      availability.date.toISOString().split('T')[0] !== dto.date ||
      availability.startTime !== dto.startTime ||
      availability.endTime !== dto.endTime
    ) {
      throw new HttpException(
        'Appointment details do not match availability',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Create appointment and mark slot as booked
    return this.prisma.$transaction(async (prisma) => {
      const appointment = await prisma.medicalCounseling.create({
        data: {
          userId,
          medicalStaffId: dto.medicalStaffId,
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

      return appointment;
    });
  }

  async updateAppointment(
    medCounId: string,
    userId: string,
    dto: UpdateAppointmentDto,
  ) {
    // Verify appointment
    const appointment = await this.prisma.medicalCounseling.findUnique({
      where: { medCounId },
    });
    if (!appointment || appointment.userId !== userId) {
      throw new HttpException(
        'Appointment not found or not owned by user',
        HttpStatus.FORBIDDEN,
      );
    }

    // Verify medical staff
    const medicalStaff = await this.prisma.medicalStaff.findUnique({
      where: { id: dto.medicalStaffId },
      include: { status: true },
    });
    if (!medicalStaff || medicalStaff.status.name !== 'approved') {
      throw new HttpException(
        'Invalid or unapproved medical staff',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Verify new availability slot
    const availability = await this.prisma.medicalStaffAvailability.findUnique({
      where: { id: dto.availabilityId },
    });
    if (
      !availability ||
      availability.medicalStaffId !== dto.medicalStaffId ||
      availability.isBooked
    ) {
      throw new HttpException(
        'Invalid or unavailable slot',
        HttpStatus.BAD_REQUEST,
      );
    }
    if (
      availability.date.toISOString().split('T')[0] !== dto.date ||
      availability.startTime !== dto.startTime ||
      availability.endTime !== dto.endTime
    ) {
      throw new HttpException(
        'Appointment details do not match availability',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Update appointment and availability in a transaction
    return this.prisma.$transaction(async (prisma) => {
      // Free the old slot
      await prisma.medicalStaffAvailability.update({
        where: { id: appointment.availabilityId },
        data: { isBooked: false },
      });

      // Update appointment
      const updatedAppointment = await prisma.medicalCounseling.update({
        where: { medCounId },
        data: {
          medicalStaffId: dto.medicalStaffId,
          availabilityId: dto.availabilityId,
          date: new Date(dto.date),
          startTime: dto.startTime,
          endTime: dto.endTime,
        },
      });

      // Mark new slot as booked
      await prisma.medicalStaffAvailability.update({
        where: { id: dto.availabilityId },
        data: { isBooked: true },
      });

      return updatedAppointment;
    });
  }

  async deleteAppointment(medCounId: string, userId: string) {
    // Verify appointment
    const appointment = await this.prisma.medicalCounseling.findUnique({
      where: { medCounId },
    });
    if (!appointment || appointment.userId !== userId) {
      throw new HttpException(
        'Appointment not found or not owned by user',
        HttpStatus.FORBIDDEN,
      );
    }

    // Delete appointment and free the slot
    return this.prisma.$transaction(async (prisma) => {
      await prisma.medicalCounseling.delete({
        where: { medCounId },
      });

      await prisma.medicalStaffAvailability.update({
        where: { id: appointment.availabilityId },
        data: { isBooked: false },
      });

      return { message: 'Appointment deleted successfully' };
    });
  }

  async getUserAppointments(userId: string) {
    // Verify user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!user || user.role.type !== 'user') {
      throw new HttpException('Invalid user', HttpStatus.FORBIDDEN);
    }

    return this.prisma.medicalCounseling.findMany({
      where: { userId },
      include: {
        medicalStaff: {
          include: {
            user: { select: { firstName: true, lastName: true } },
            profession: true,
          },
        },
      },
      orderBy: { date: 'asc' },
    });
  }
}
