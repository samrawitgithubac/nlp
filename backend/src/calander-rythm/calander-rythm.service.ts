import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CalanderRythmDto, CalanderRythmUpdateDto } from './dto';

@Injectable()
export class CalanderRythmService {
    constructor(private prisma: PrismaService) {}

    async getCalanderRythms() {
        try {
            // Fetch all calanderRythms
            const calanderRythms = await this.prisma.calendarRythmMethod.findMany();
            // If no data found, return not found exception
            if (!calanderRythms || calanderRythms.length === 0) {
                return new NotFoundException('No data found.');
            }
            return calanderRythms;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async getCalanderRythmById(userId: string, calanderRythmId: string) {
        try {
            // Fetch calanderRythm by id
            const calanderRythm = await this.prisma.calendarRythmMethod.findUnique({
                where: {
                    CalendarRythmId: calanderRythmId,
                    userId,
                },
            });
    
            // If no data found, return not found exception
            if (!calanderRythm) {
                return new NotFoundException('No data found.');
            }
            return calanderRythm;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async createCalanderRythm(userId: string, calanderRythmDto: CalanderRythmDto) {
        try {
            // Check if data exists for the user
            const calanderRythm = await this.prisma.calendarRythmMethod.findFirst({
                where:{
                    userId:userId
                }
            })
            // If data exists, throw error
            if (calanderRythm){
                throw new Error("Data exists for this user.")
            }
            // Create new calanderRythm
            const newcalanderRythm = await this.prisma.calendarRythmMethod.create({
                data: {
                    ...calanderRythmDto,
                    userId: userId,
                },
            });
            return newcalanderRythm;
        } catch (error) {
            return new BadRequestException(error.message)
        }
    }

    async updateCalanderRythm(userId: string, calanderRythmId: string, calanderRythmDto: CalanderRythmUpdateDto) {
        try {
            // Check if data exists for the user
            const calanderRythm = await this.prisma.calendarRythmMethod.findUnique({
                where: {
                    CalendarRythmId: calanderRythmId,
                    userId,
                },
            });
            // If no data found, return not found exception
            if (!calanderRythm) {
                return new NotFoundException('No data found.');
            }
            // Update calanderRythm
            const updateCalanderRythm = await this.prisma.calendarRythmMethod.update({
                where: {
                    CalendarRythmId: calanderRythmId,
                    userId,
                },
                data: calanderRythmDto,
            });
            return updateCalanderRythm;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async deleteCalanderRythm(userId: string, calanderRythmId: string) {
        try {
            // Check if data exists for the user
            const calanderRythm = await this.prisma.calendarRythmMethod.findUnique({
                where: {
                    CalendarRythmId: calanderRythmId,
                    userId,
                },
            });
            // If no data found, return not found exception
            if (!calanderRythm) {
                return new NotFoundException('No data found.');
            }
            // Delete calanderRythm
            const deletedCalandarRythm = await this.prisma.calendarRythmMethod.delete({
                where: {
                    CalendarRythmId: calanderRythmId,
                    userId,
                },
            });
            return deletedCalandarRythm; 
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }
}
