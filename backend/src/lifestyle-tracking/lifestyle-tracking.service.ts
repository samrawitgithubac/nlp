import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateLifestyleTrackingRequestDTO,
  UpdateLifestyleTrackingRequestDTO,
} from './dto';

@Injectable()
export class LifestyleTrackingService {
  constructor(private prisma: PrismaService) {}

  async getLifestyleTrackings(userId: string) {
    try {
      const records = await this.prisma.lifestyleTracking.findMany({
        where: { userId },
      });
      if (!records || records.length === 0) {
        throw new NotFoundException('No lifestyle tracking records found.');
      }
      return records;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getLifestyleTrackingById(userId: string, lifestyleId: string) {
    try {
      const record = await this.prisma.lifestyleTracking.findFirst({
        where: { lifestyleId, userId },
      });
      if (!record) {
        throw new NotFoundException('Lifestyle tracking record not found.');
      }
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async createLifestyleTracking(
    userId: string,
    dto: CreateLifestyleTrackingRequestDTO,
  ) {
    try {
      const existing = await this.prisma.lifestyleTracking.findFirst({
        where: { userId, date: new Date(dto.date) },
      });
      if (existing) {
        throw new ForbiddenException(
          'Lifestyle tracking record for this date already exists.',
        );
      }

      const record = await this.prisma.lifestyleTracking.create({
        data: {
          userId,
          date: new Date(dto.date),
          sleepHours: dto.sleepHours,
          screenTime: dto.screenTime,
          meditation: dto.meditation,
          smoking: dto.smoking,
          alcohol: dto.alcohol,
          stressLevel: dto.stressLevel,
          notes: dto.notes,
        },
      });
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateLifestyleTracking(
    userId: string,
    lifestyleId: string,
    dto: UpdateLifestyleTrackingRequestDTO,
  ) {
    try {
      const existing = await this.prisma.lifestyleTracking.findFirst({
        where: { lifestyleId, userId },
      });
      if (!existing) {
        throw new NotFoundException('Lifestyle tracking record not found.');
      }

      if (dto.date) {
        const existingOnDate = await this.prisma.lifestyleTracking.findFirst({
          where: { userId, date: new Date(dto.date), NOT: { lifestyleId } },
        });
        if (existingOnDate) {
          throw new ForbiddenException(
            'Lifestyle tracking record for this date already exists.',
          );
        }
      }

      const record = await this.prisma.lifestyleTracking.update({
        where: { lifestyleId },
        data: {
          date: dto.date ? new Date(dto.date) : undefined,
          sleepHours: dto.sleepHours,
          screenTime: dto.screenTime,
          meditation: dto.meditation,
          smoking: dto.smoking,
          alcohol: dto.alcohol,
          stressLevel: dto.stressLevel,
          notes: dto.notes,
        },
      });
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async deleteLifestyleTracking(userId: string, lifestyleId: string) {
    try {
      const existing = await this.prisma.lifestyleTracking.findFirst({
        where: { lifestyleId, userId },
      });
      if (!existing) {
        throw new NotFoundException('Lifestyle tracking record not found.');
      }

      return await this.prisma.lifestyleTracking.delete({
        where: { lifestyleId },
      });
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
