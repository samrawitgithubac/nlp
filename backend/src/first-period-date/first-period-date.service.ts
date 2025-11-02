import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { FirstPeriodDateDto } from './dto';

@Injectable()
export class FirstPeriodDateService {
    constructor (private prisma: PrismaService) {}

    async getFirstPeriodDate(userId: string) {
        try {
            // Fetch all firstPeriodDates
            const FirstPeriodDates = await this.prisma.firstPeriodDate.findMany({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'asc'            
                }
            });
            // If no data found, return not found exception
            if (!FirstPeriodDates || FirstPeriodDates.length === 0) {
                return new NotFoundException('No data found.')
            }
            return FirstPeriodDates;
        } catch (error) {
            return new BadRequestException(error.message)   
        }
    }

    async getFirstPeriodDateById(userId: string, firstPeriodDateId: string) {
        try {
            // Fetch firstPeriodDate by id
            const FirstPeriodDate = await this.prisma.firstPeriodDate.findUnique({
                where: {
                    firstPeriodDateId: firstPeriodDateId,
                    userId: userId,
                }
            });
            // If no data found, return not found exception
            if (!FirstPeriodDate){
                return new NotFoundException('No data found.')
            }
    
            return FirstPeriodDate;
        } catch (error) {
            return new BadRequestException(error.message) 
        }
    }

    async createFirstPeriodDate(userId: string, firstPeriodDateDto: FirstPeriodDateDto){
        try {
            // Check if data exists for the user
            const existingFirstPeriodDate = await this.prisma.firstPeriodDate.findFirst({
                where: {
                    date: firstPeriodDateDto.date,
                    userId: userId
                }
            })
            // If data exists, throw error
            if (existingFirstPeriodDate){
                return new BadRequestException('Data exists for this date.')
            }
            // Create new firstPeriodDate
            return await this.prisma.firstPeriodDate.create({
                data:{
                    ...firstPeriodDateDto,
                    userId
                }
            })
        } catch (error) {
            return new BadRequestException(error.message)   
        }
    }

    async updateFirstPeriodDate(userId: string, firstPeriodDateId: string, firstPeriodDateDto: FirstPeriodDateDto) {
        try {
            // Fetch firstPeriodDate by id
            const firstPeriodDate = await this.prisma.firstPeriodDate.findUnique({
                where: {
                    firstPeriodDateId: firstPeriodDateId,
                    userId: userId
                }
            })

            // If no data found, return not found exception
            if (!firstPeriodDate){
                return new NotFoundException('No data found.')
            }
            // Update firstPeriodDate
            const updateFirstPeriodDate = await this.prisma.firstPeriodDate.update({
                where: {
                    firstPeriodDateId: firstPeriodDateId
                },
                data: {
                    ...firstPeriodDateDto
                }
            })
            return updateFirstPeriodDate
        } catch (error) {
            return new BadRequestException(error.message)
        }
    }

    async deleteFirstPeriodDate(userId: string, firstPeriodDateId: string) {
        try {
            // Fetch firstPeriodDate by id
            const firstPeriodDate = await this.prisma.firstPeriodDate.findUnique({
                where: {
                    firstPeriodDateId: firstPeriodDateId,
                    userId: userId
                }
            });
            /// If no data found, return not found exception
            if (!firstPeriodDate) {
                return new NotFoundException('No data found.')
            }
            // Delete firstPeriodDate
            const deletedFirstPeriodDate = await this.prisma.firstPeriodDate.delete({
                where: {
                    firstPeriodDateId: firstPeriodDateId
                }
            })
            return deletedFirstPeriodDate;
        } catch (error) {
            return new BadRequestException(error.message)
        }
    }
}
