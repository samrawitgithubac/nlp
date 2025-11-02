import { ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { FitnessTrackingDto, UpdateFitnessTrackingDto } from './dto/fitness-tracking.dto';

@Injectable()
export class FitnessTrackingService {
    constructor( private prisma: PrismaService) {}

    async getFitnessTracking(userId: string) {
        try{
            const fitnessTrackings = await this.prisma.fitnessTracking.findMany({
                where: {
                    userId
                }
            });
            if(fitnessTrackings.length === 0 || !fitnessTrackings){
                return new NotFoundException('No fitness tracking data found');
            }
            return fitnessTrackings
        }
        catch(error){
            return new InternalServerErrorException(error.message);
        }
    }

    async getFitnessTrackingById(fitnessId: string, userId: string) {
        try{
            const fitnessTracking = await this.prisma.fitnessTracking.findUnique({
                where: {
                    fitnessId,
                    userId
                }
            });
            if(!fitnessTracking){
                return new NotFoundException('No fitness tracking data found');
            }
            return fitnessTracking;
        }
        catch(error){
            return new InternalServerErrorException(error.message);
        }
    }

    async createFitnessTracking(userId: string, fitnessTrackingDto: FitnessTrackingDto) {
        try{
            const existingFitnessTracking = await this.prisma.fitnessTracking.findFirst({
                where: {
                    userId,
                    date: fitnessTrackingDto.date
                }
            });
            if (existingFitnessTracking){
                return new ForbiddenException('Data already exists for this date.');
            }
            const fitnessTracking = await this.prisma.fitnessTracking.create({
                data: {
                    userId,
                    ...fitnessTrackingDto
                }
            });
            return fitnessTracking;
        }
        catch(error){
            console.error(error)
        }
    }

    async updateFitnessTracking(userId: string, fitnessId: string, fitnessTrackingDto: UpdateFitnessTrackingDto) {
        try{
            const existingFitnessTracking = await this.prisma.fitnessTracking.findUnique({
                where: {
                    fitnessId,
                    userId
                }
            });
            if(!existingFitnessTracking){
                return new NotFoundException('No fitness tracking data found');
            }
            const fitnessTracking = await this.prisma.fitnessTracking.update({
                where: {
                    fitnessId
                },
                data: {
                    ...fitnessTrackingDto
                }
            });
            return fitnessTracking;
        }
        catch(error){
            return new InternalServerErrorException(error.message);
        }
    }

    async deleteFitnessTracking(userId: string, fitnessId: string) {
        try {
            const existingFitnessTracking = await this.prisma.fitnessTracking.findUnique({
                where: {
                    fitnessId,
                    userId
                }
            });
            if(!existingFitnessTracking){
                return new NotFoundException('No fitness tracking data found');
            }
            const fitnessTracking = await this.prisma.fitnessTracking.delete({
                where: {
                    fitnessId
                }
            });
            return fitnessTracking;
        } catch (error) {
            return new InternalServerErrorException(error.message);            
        }
    }

}
