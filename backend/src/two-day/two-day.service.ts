import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { TwoDayDto, TwoDayUpdateDto } from './dto';

@Injectable()
export class TwoDayService {
    constructor(private prisma: PrismaService) {} 
    
    async getTwoDay(userId: string) {
        try {
            // Fetch all twoDays for the user
            const twoDay = await this.prisma.twoDayMethod.findMany(
                {
                    where: {
                        userId: userId
                    },
                    orderBy: {
                        date: 'asc'            
                    }
                }
            );
            // If no data found, return not found exception
            if(twoDay.length === 0) {
                return new NotFoundException('No data found.');
            }
            return twoDay;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async getTwoDayById(userId: string, twoDayId: string) { 
        try {
            // Fetch twoDay by twoDayId for the user
            const twoDay = await this.prisma.twoDayMethod.findUnique(
                {
                    where: {
                        TwoDayId: twoDayId,
                        userId: userId
                    }
                }
            );
            // If no data found, return not found exception
            if(!twoDay) {
                return new NotFoundException('No data found.');
            }
            return twoDay;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async createTwoDay(userId: string, twoDay: TwoDayDto) {
        try {
            // Check if data exists for the user by the same date
            const existingTwoDay = await this.prisma.twoDayMethod.findFirst({
                where: {
                    userId: userId,
                    date: twoDay.date
                }
            });
            // If data exists, throw error
            if(existingTwoDay) {
                throw new Error('Data exists for this date.');
            }
            // check if data exists for the user
            const existingTwoDayData = await this.prisma.twoDayMethod.findFirst({
                where: {
                    userId: userId
                }
            });
            // if data doesn't exist add the new twoday
            if(!existingTwoDayData) {
                return await this.prisma.twoDayMethod.create({
                    data: {
                        ...twoDay,
                        userId: userId
                    }
                });
            }
            // if it exist, check if there is data for the previous day
            const preDays = new Date(new Date(twoDay.date).getTime() - 1 * 24 * 60 * 60 * 1000);
            const preTwoDay = await this.prisma.twoDayMethod.findFirst({
                where: {
                    userId: userId,
                    date: preDays
                }
            });
            // if there is no data for the previous day, throw error
            if(!preTwoDay) {
                throw new Error('No data found for the previous day.');
            }
            // if there is data for the previous day, add the new twoday
            const newTwoDay = await this.prisma.twoDayMethod.create({
                data: {
                    ...twoDay,
                    userId: userId
                }
            });
            return newTwoDay; 
        } catch (error) {
            return new BadRequestException(error.message); 
        } 
    }

    async updateTwoDay(userId: string, twoDayId: string, twoDay: TwoDayUpdateDto) {
        try {
            // Fetch twoDay by twoDayId for the user
            const twoDayData = await this.prisma.twoDayMethod.findUnique({
                where: {
                    TwoDayId: twoDayId,
                    userId: userId
                }
            });
            // If no data found, return not found exception
            if(!twoDayData) {
                return new NotFoundException('No data found.');
            }
            // Update the twoDay
            const updatedTwoDay = await this.prisma.twoDayMethod.update({
                where: {
                    TwoDayId: twoDayId,
                    userId: userId
                },
                data: twoDay
            });
            return updatedTwoDay;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async deleteTwoDay(userId: string, twoDayId: string) {
        try {
            // Fetch twoDay by twoDayId for the user
            const twoDayData = await this.prisma.twoDayMethod.findUnique({
                where: {
                    TwoDayId: twoDayId,
                    userId: userId
                }
            });
            // If no data found, return not found exception
            if(!twoDayData) {
                return new NotFoundException('No data found.');
            }
            // Delete the twoDay
            const deletedTwoDay = await this.prisma.twoDayMethod.delete({
                where: {
                    TwoDayId: twoDayId,
                    userId: userId
                }
            });
            return deletedTwoDay;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async getFertilityStatus(userId: string){
        try {
            // Get the current date
            const currentDate = new Date();
            currentDate.setUTCHours(0, 0, 0, 0);
            // Get the date two days ago
            const startDate = new Date();
            startDate.setDate(currentDate.getDate() - 2);
            startDate.setUTCHours(0, 0, 0, 0);
            // Fetch the twoDays for the user between the two dates
            const twoDays = await this.prisma.twoDayMethod.findMany({
                where: {
                    date:{
                        gte: startDate,
                        lt: currentDate
                    },
                    userId: userId
                },
                orderBy: {
                    date: 'asc'
                }
            });
            
            // if there is no enough data, return not enough data
            if(twoDays.length < 2){
                return 'Not enough data';
            }
            // if both days doen't have cervical secretion, return unfertile today
            if (!twoDays[0].cerSecStatus && !twoDays[1].cerSecStatus){
                return 'Unfertile today.';
            }
            // else return fertile
            else{
                return 'Fertile today.';
            }
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }
}
