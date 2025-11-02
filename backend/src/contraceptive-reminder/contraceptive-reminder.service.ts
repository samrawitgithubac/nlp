import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateContraceptiveReminderRequestDTO,
  UpdateContraceptiveReminderRequestDTO,
} from './dto';

@Injectable()
export class ContraceptiveReminderService {
  constructor(private prisma: PrismaService) {}

  async getContraceptiveReminders(userId: string) {
    try {
      const reminders = await this.prisma.contraceptiveReminder.findMany({
        where: { userId },
      });
      if (!reminders || reminders.length === 0) {
        throw new NotFoundException('No contraceptive reminders found.');
      }
      return reminders;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getContraceptiveReminderById(userId: string, reminderId: number) {
    try {
      const reminder = await this.prisma.contraceptiveReminder.findFirst({
        where: { reminderId, userId },
      });
      if (!reminder) {
        throw new NotFoundException('Contraceptive reminder not found.');
      }
      return reminder;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createContraceptiveReminder(
    userId: string,
    dto: CreateContraceptiveReminderRequestDTO,
  ) {
    try {
      const existing = await this.prisma.contraceptiveReminder.findFirst({
        where: {
          userId,
          scheduleDate: new Date(dto.scheduleDate),
          contraceptiveType: dto.contraceptiveType,
        },
      });
      if (existing) {
        throw new ForbiddenException(
          'Contraceptive reminder for this date and type already exists.',
        );
      }

      const reminder = await this.prisma.contraceptiveReminder.create({
        data: {
          userId,
          contraceptiveType: dto.contraceptiveType,
          scheduleDate: new Date(dto.scheduleDate),
          frequency: dto.frequency,
          notificationEnabled: dto.notificationEnabled,
          notes: dto.notes,
        },
      });
      return reminder;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateContraceptiveReminder(
    userId: string,
    reminderId: number,
    dto: UpdateContraceptiveReminderRequestDTO,
  ) {
    try {
      const existing = await this.prisma.contraceptiveReminder.findFirst({
        where: { reminderId, userId },
      });
      if (!existing) {
        throw new NotFoundException('Contraceptive reminder not found.');
      }

      if (dto.scheduleDate && dto.contraceptiveType) {
        const existingOnDate =
          await this.prisma.contraceptiveReminder.findFirst({
            where: {
              userId,
              scheduleDate: new Date(dto.scheduleDate),
              contraceptiveType: dto.contraceptiveType,
              NOT: { reminderId },
            },
          });
        if (existingOnDate) {
          throw new ForbiddenException(
            'Contraceptive reminder for this date and type already exists.',
          );
        }
      }

      const reminder = await this.prisma.contraceptiveReminder.update({
        where: { reminderId },
        data: {
          contraceptiveType: dto.contraceptiveType,
          scheduleDate: dto.scheduleDate
            ? new Date(dto.scheduleDate)
            : undefined,
          frequency: dto.frequency,
          notificationEnabled: dto.notificationEnabled,
          notes: dto.notes,
        },
      });
      return reminder;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteContraceptiveReminder(userId: string, reminderId: number) {
    try {
      const existing = await this.prisma.contraceptiveReminder.findFirst({
        where: { reminderId, userId },
      });
      if (!existing) {
        throw new NotFoundException('Contraceptive reminder not found.');
      }

      return await this.prisma.contraceptiveReminder.delete({
        where: { reminderId },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
