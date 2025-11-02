import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { StandardDayDto } from './dto';

@Injectable()
export class StandardDayService {

    constructor(private prisma: PrismaService) {}

    async getStandardDays(userId: string) {
        try {
            // Fetch all standardDays
            const standardDays = await this.prisma.standardDayMethod.findMany({
                where: {
                    userId: userId,
                }
            });
            // If no data found, return not found exception
            if (!standardDays || standardDays.length === 0) {
                return new NotFoundException('No data found.');
            }
            return standardDays;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async getStandardDayById(userId : string, standardDayId: string) {
        try {
            // Fetch standardDay by id
            const standardDay = await this.prisma.standardDayMethod.findUnique({
                where: {
                    StandardDayId: standardDayId,
                    userId: userId,
                },
            });
            // If no data found, return not found exception
            if (!standardDay) {
                return new NotFoundException('No data found.');
            }
            return standardDay;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }
    async createStandardDay(userId: string, standardDayDto: StandardDayDto) {
        try {
            // Check if data exists for the user
            const existingStandardDay = await this.prisma.standardDayMethod.findFirst({
                where: {
                    userId: userId
                }
            });
            // If data exists, throw error
            if (existingStandardDay){
                throw new Error('Data exists for this user.')
            }
            // Create new standardDay
            const standardDay = await this.prisma.standardDayMethod.create({
                data: {
                    ...standardDayDto,
                    userId: userId,
                },
            });
            return standardDay;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }
    async updateStandardDay(userId: string, standardDayId: string, standardDayDto: StandardDayDto) {
        try {
            // Check if data exists for the user with the standardDayId
            const standardDay = await this.prisma.standardDayMethod.findUnique({
                where: {
                    StandardDayId: standardDayId,
                    userId: userId,
                },
            });
            // If no data found, return not found exception
            if (!standardDay) {
                return new NotFoundException('No data found.');
            }
            // Update the standardDay
            const updateStandardDay = await this.prisma.standardDayMethod.update({
                where: {
                    StandardDayId: standardDayId,
                    userId: userId,
                },
                data: standardDayDto,
            });
            return updateStandardDay;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }
    async deleteStandardDay(userId: string, standardDayId: string) {

        try {
            // Check if data exists for the user with the standardDayId
            const standardDay = await this.prisma.standardDayMethod.findUnique({
                where: {
                    StandardDayId: standardDayId,
                    userId: userId,
                },
            });
            // If no data found, return not found exception
            if (!standardDay) {
                return new NotFoundException('No data found.');
            }
            // Delete the standardDay
            const deletedStandardDay = await this.prisma.standardDayMethod.delete({
                where: {
                    StandardDayId: standardDayId,
                    userId: userId,
                },
            });
            return deletedStandardDay;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }
}
