import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { OvulationDto, OvulationUpdateDto } from './dto';

@Injectable()
export class OvulationService {
    constructor(private prisma: PrismaService) {}

    async getOvulation(userId: string) {
        try {
            // Fetch all ovulationData
            const ovulationData = await this.prisma.ovulationMethod.findMany({
                where: {
                    userId: userId,
                },
                orderBy: {
                    date: 'asc'            
                }
            })
            // If no data found, return not found exception
            if (!ovulationData || ovulationData.length === 0) {
                return new NotFoundException('No data found.')
            }
            return ovulationData;
        } catch (error) {
            return new BadRequestException(error.message);      
        }
    }

    async getOvulationById(userId: string, ovulationMethodId: string) {
        try {
            // Fetch ovulationData by id
            const ovulationData = await this.prisma.ovulationMethod.findUnique({
                where: {
                    ovulationMethodId: ovulationMethodId,
                    userId: userId,
                }
            })

            // If no data found, return not found exception
            if(!ovulationData) {
                return new NotFoundException('No data found.');
            }
            return ovulationData;
        } catch (error) {
            return new BadRequestException(error.message);    
        }
    }

    async createOvulation(userId: string, ovulationDto: OvulationDto) {
        try {
            // Check if data exists for the user
            const existingOvulation = await this.prisma.ovulationMethod.findFirst({
                where: {
                    date: ovulationDto.date,
                    userId: userId
                }
            })
            // If data exists, throw error
            if (existingOvulation) {
                return new BadRequestException('Data exists for this date.')
            }
            // Fetch the latest first period date based on date
            const firstPeriodDate = await this.prisma.FirstPeriodDate.findFirst({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'desc',
                }
            })
            // if no data found for the first period date, return bad request exception
            if (!firstPeriodDate) {
                return new BadRequestException('No data found for the first period date.')
            }
            const ovulationDtoDate = new Date(ovulationDto.date);
            // if ovulation date is before the first period date, return bad request exception
            if (ovulationDtoDate < firstPeriodDate.date) {
                return new BadRequestException('Ovulation date should be after the first period date.')
            }
            const areEqual = (date1: Date, date2: Date): boolean => {
                return (
                    date1.getFullYear() === date2.getFullYear() &&
                    date1.getMonth() === date2.getMonth() &&
                    date1.getDate() === date2.getDate()
                );
            };
            // if ovulation date is equal to the first period date, create ovulation data
            if (areEqual(firstPeriodDate.date, ovulationDtoDate)) {
                return await this.prisma.ovulationMethod.create({
                    data: {
                        ...ovulationDto,
                        userId: userId,
                    }
                })
            }
            // if ovulation date is after the first period date, check if the previous day has data
            const preDay = new Date(ovulationDtoDate.getTime() - 1 * 24 * 60 * 60 * 1000) 
            const preDayOvulation = await this.prisma.ovulationMethod.findFirst({
                where: {
                    userId: userId,
                    date: preDay,
                }
            })
            // if no preday data, return bad request exception
            if (!preDayOvulation) {
                return new BadRequestException('No data found for the previous day.')
            }
            // create new ovulation data
            const newOvulationDate = await this.prisma.ovulationMethod.create({
                data: {
                    ...ovulationDto,
                    userId: userId,
    
                }
            })
            return newOvulationDate;
        } catch (error) {
            return new BadRequestException(error.message);  
        }
    }

    async updateOvulation(userId: string, ovulationMethodId: string, ovulationDto: OvulationUpdateDto) {
        try {
            // tries to update the data
            const updateOvulation = await this.prisma.ovulationMethod.update({
                where: {
                    ovulationMethodId: ovulationMethodId,
                    userId: userId,
                },
                data: {
                    ...ovulationDto,
                }
            })
            // if no data, return not found exception
            if (!updateOvulation) {
                return new NotFoundException('No data found.')
            }
            return updateOvulation;
        } catch (error) {
            return new BadRequestException(error.message);      
        }
    }

    async deleteOvulation(userId: string, ovulationMethodId: string) {
        try {
            // tries to delete the data
            const deletedOvulation = await this.prisma.ovulationMethod.delete({
                where: {
                    ovulationMethodId: ovulationMethodId,
                    userId: userId,
                }
            })
            // if no data, return not found exception
            if (!deletedOvulation) {
                return new NotFoundException('No data found.')
            }
            return deletedOvulation; 
        } catch (error) {
            return new BadRequestException(error.message);
        }   
    }

    async getFertilityStatus(userId: string) {
        try {
            // fetch ovulation data for the current date
            const currentDate = new Date();
            currentDate.setUTCHours(0, 0, 0, 0);
            const ovulationData = await this.prisma.ovulationMethod.findFirst({
                where: {
                    date: currentDate,
                    userId: userId
                }
            })
            
            // if no ovulation data, return not found exception
            if (!ovulationData){
                return new NotFoundException('No data found for today.');
            }
            // if cerSecStatus or bleedingStatus of the data is true, return fertile today
            if (ovulationData.cerSecStatus || ovulationData.bleedingStatus){
                return 'Fertile Today.';
            }
            // fetch latest firstPeriodDate based on date
            const firstPeriodDate = await this.prisma.FirstPeriodDate.findFirst({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'desc', 
                },
            });
            // fetch ovulation data from firstPeriodDate to current date
            const ovulationDataList = await this.prisma.ovulationMethod.findMany({
                where: {
                    userId: userId,
                    date: {
                        gte: firstPeriodDate.date
                    }
                },
                orderBy: {
                    date: 'asc'
                },
            });

            // determine the peak day
            var peakDay: Date;
            for (let i = 0; i < ovulationDataList.length; i++){
                if (ovulationDataList[i].cerSecStatus && !(ovulationDataList[i].bleedingStatus) && !(ovulationDataList[i + 1].cerSecStatus)){
                    peakDay = ovulationDataList[i].date;
                }
            }
            // if peak day isn't determined and cerSecStatus is false for the current date return not fertile
            if (peakDay === undefined && !ovulationData.cerSecStatus){
                return 'Not fertile today but not for two consecutive days.';
            }
            // if peak day is determined return not fertile from the next day of peakday up to next period
            const nextDay = new Date(peakDay);
            nextDay.setDate(peakDay.getDate() + 1);
            return `Not fertile from ${nextDay.toDateString()} until next period.`;
        } catch (error) {
            return new BadRequestException(error.message);     
        }
    }
}
