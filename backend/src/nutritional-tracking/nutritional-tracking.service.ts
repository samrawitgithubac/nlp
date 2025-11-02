import { ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { NutritionalTrackingDto, UpdateNutritionalTrackingDto } from './dto';

@Injectable()
export class NutritionalTrackingService {
    constructor( private prisma: PrismaService) { }

    async getNutritionalTracking(userId: string) {
        try {
            const nutritionalTrackings = await this.prisma.nutritionalTracking.findMany({
                where: {    userId: userId }
            });
            if (nutritionalTrackings.length === 0 || !nutritionalTrackings) {
                return new NotFoundException('No nutritional tracking data found');
            }
            return nutritionalTrackings;
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async getNutritionalTrackingById(userId: string, nutritionId: string){
        try {
            const nutritionalTracking = await this.prisma.nutritionalTracking.findUnique({
                where: { 
                    nutritionId: nutritionId, 
                    userId: userId
                }
            });
            if (!nutritionalTracking) {
                return new NotFoundException('No nutritional tracking data found');
            }
            return nutritionalTracking;
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async createNutritionalTracking(userId: string, nutritionalTrackingDto: NutritionalTrackingDto) {
        try {
            const existingNutritionalTracking = await this.prisma.nutritionalTracking.findFirst({
                where: {
                    date: nutritionalTrackingDto.date,
                    mealType: nutritionalTrackingDto.mealType,
                    userId: userId
                }
            });
            if (existingNutritionalTracking) {
                return new ForbiddenException('Nutritional tracking data already exists for the date.');
            }
            const nutritionalTracking = await this.prisma.nutritionalTracking.create({
                data: {
                    ...nutritionalTrackingDto,
                    userId: userId
                }
            });
            return nutritionalTracking;
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async updateNutritionalTracking(userId: string, nutritionId: string, nutritionalTrackingDto: UpdateNutritionalTrackingDto) {
        try {
            const existingNutritionalTracking = await this.prisma.nutritionalTracking.findUnique({
                where: {
                    nutritionId: nutritionId,
                    userId: userId
                }
            });
            if (!existingNutritionalTracking) {
                return new NotFoundException('No nutritional tracking data found');
            }
            const nutritionalTracking = await this.prisma.nutritionalTracking.update({
                where: {
                    nutritionId: nutritionId
                },
                data: {
                    ...nutritionalTrackingDto
                }
            });
            return nutritionalTracking;
        }
        catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }

    async deleteNutritionalTracking(userId: string, nutritionId: string) {
        try {
            const existingNutritionalTracking = await this.prisma.nutritionalTracking.findUnique({
                where: {
                    nutritionId: nutritionId,
                    userId: userId
                }
            });
            if (!existingNutritionalTracking) {
                return new NotFoundException('No nutritional tracking data found');
            }
            const nutritionalTracking = await this.prisma.nutritionalTracking.delete({
                where: {
                    nutritionId: nutritionId
                }
            });
            return nutritionalTracking;
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }
}
