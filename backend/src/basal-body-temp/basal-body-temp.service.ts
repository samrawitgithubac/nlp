import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { BasalBodyTempDto, BasalBodyTempUpdateDto } from './dto/basal-body-temp.dto';

@Injectable()
export class BasalBodyTempService {
    constructor(private prisma: PrismaService) {}

    async getBasalBodyTemp(userId: string) {
        try {
            const basalBodyTemp = await this.prisma.basalBodyTempMethod.findMany(
                {
                    where: {
                        userId: userId
                    },
                    orderBy: {
                        date: 'asc'            
                    }
                }
            );

            // If no data is found, return a NotFoundException
            if (!basalBodyTemp || basalBodyTemp.length === 0) {
                return new NotFoundException('No data found');
            }
            return basalBodyTemp;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async getBasalBodyTempById(userId: string, basalBodyTempId: string) {
        try {
            const basalBodyTemp = await this.prisma.basalBodyTempMethod.findUnique(
                {
                    where: {
                        BasalBodyTempId: basalBodyTempId,
                        userId: userId
                    }
                }
            );

            // If no data is found, return a NotFoundException
            if (!basalBodyTemp) {
                return new NotFoundException('No data found');
            }
            return basalBodyTemp;
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async createBasalBodyTemp(userId: string, basalBodyTempDto: BasalBodyTempDto) {
        try {
            const existingBasalBodyTemp = await this.prisma.basalBodyTempMethod.findFirst({
                where: {
                    date: basalBodyTempDto.date,
                    userId: userId
                }
            })

            // If data already exists for the date, return a BadRequestException
            if (existingBasalBodyTemp) {
                return new BadRequestException('data exists for this date.')
            }

            // Fetch the first period date
            const firstPeriodDate = await this.prisma.FirstPeriodDate.findFirst({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'desc', 
                },
            });

            // If no first period date is found, return a BadRequestException
            if (!firstPeriodDate) {
                return new BadRequestException('No data found for the first period date.');
            }
            const areDatesEqual = (date1: Date, date2: Date): boolean => {
                return (
                    date1.getFullYear() === date2.getFullYear() &&
                    date1.getMonth() === date2.getMonth() &&
                    date1.getDate() === date2.getDate()
                );
            };

            const basalBodyTempDate = new Date(basalBodyTempDto.date);
            // If the date of the basal body temp is the same as the first period date, set the tempStatus to 'low'
            if (areDatesEqual(firstPeriodDate.date, basalBodyTempDate)){
                const basalBodyTemp = await this.prisma.basalBodyTempMethod.create({
                    data: {
                        ...basalBodyTempDto,
                        tempStatus: 'low',
                        userId: userId,
                    }
                })
                return basalBodyTemp;
            }

            // Fetch the basal body temp for the previous day
            const preDay = new Date(new Date(basalBodyTempDto.date).getTime() - 1 * 24 * 60 * 60 * 1000);
            const preDayBasalBodyTemp = await this.prisma.basalBodyTempMethod.findFirst({
                where: {
                    date: preDay,
                    userId: userId
                }
            })

            // If no data is found for the previous day, return a BadRequestException
            if (!preDayBasalBodyTemp) {
                throw new BadRequestException('No data found for the previous day');
            }
            // Determine the tempStatus
            const tempStatus = await this.determineTempStatus(userId, firstPeriodDate.date, basalBodyTempDate, basalBodyTempDto.temp);
            // If the tempStatus is 'invalidTemp', return a BadRequestException
            if (tempStatus === 'invalidTemp'){
                throw new Error('Invalid Temperature.');
            }

            // Create the basal body temp
            const basalBodyTemp = await this.prisma.basalBodyTempMethod.create({
                data: {
                    ...basalBodyTempDto,
                    userId: userId,
                    tempStatus: tempStatus
                }
            });
            return basalBodyTemp;
        } catch (error) {
            console.log(error);
            return new BadRequestException(error.message);
        }
    }

    async updateBasalBodyTemp(userId: string, basalBodyTempId: string, basalBodyTempDto: BasalBodyTempUpdateDto) {
        try {
            // Fetch the existing basal body temp 
            const existingBasalBodyTemp = await this.prisma.basalBodyTempMethod.findUnique({
                where: {
                    BasalBodyTempId: basalBodyTempId,
                    userId: userId
                }
            });

            // If no data is found, return a NotFoundException
            if (!existingBasalBodyTemp) {
                return new NotFoundException('No data found');
            }
            
            // Fetch the first period date
            const firstPeriodDate = await this.prisma.FirstPeriodDate.findFirst({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'desc', 
                },
            });
            const areDatesEqual = (date1: Date, date2: Date): boolean => {
                return (
                    date1.getFullYear() === date2.getFullYear() &&
                    date1.getMonth() === date2.getMonth() &&
                    date1.getDate() === date2.getDate()
                );
            };

            const basalBodyTempDate = new Date(existingBasalBodyTemp.date);
            // If the date of the basal body temp is the same as the first period date, set the tempStatus to 'low'
            if (areDatesEqual(firstPeriodDate.date, basalBodyTempDate)){
                const updatedBasalBodyTemp = await this.prisma.basalBodyTempMethod.update({
                    where: {
                        BasalBodyTempId: basalBodyTempId
                    },
                    data: {
                        ...basalBodyTempDto,
                        tempStatus: 'low',
                        userId: userId,
                    },
                })
                return updatedBasalBodyTemp;
            }
            
            // determine the tempStatus
            const tempStatus = await this.determineTempStatus(userId, firstPeriodDate.date,existingBasalBodyTemp.date, basalBodyTempDto.temp);

            // If the tempStatus is 'invalidTemp', return a BadRequestException
            if (tempStatus === 'invalidTemp'){
                throw new Error('Invalid Temperature.');
            }
            // Update the basal body temp
            const updatedBasalBodyTemp = await this.prisma.basalBodyTempMethod.update({
                where: {
                    BasalBodyTempId: basalBodyTempId
                },
                data: {
                    ...basalBodyTempDto,
                    tempStatus: tempStatus
                }
            });
            return updatedBasalBodyTemp;
        } catch (error) {
            console.log(error);
            return new BadRequestException(error.message);
        }
    }

    async deleteBasalBodyTemp(userId: string, basalBodyTempId: string) {
        try {
            // Fetch the basal body temp
            const basalBodyTemp = await this.prisma.basalBodyTempMethod.findUnique({
                where: {
                    BasalBodyTempId: basalBodyTempId,
                    userId: userId
                }
            });
            // If no data is found, return a NotFoundException
            if (!basalBodyTemp) {
                return new NotFoundException('No data found');
            }
            // Delete the basal body temp
            const deletedBasalBodyTemp = await this.prisma.basalBodyTempMethod.delete({
                where: {
                    BasalBodyTempId: basalBodyTempId
                }
            });
            return deletedBasalBodyTemp; 
        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async getFertilityStatus(userId: string) {
        try {
            // Fetch the first period date
            const firstPeriodDate = await this.prisma.firstPeriodDate.findFirst({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'desc', 
                },
            });

            // If no first period date is found, return a BadRequestException
            if (!firstPeriodDate) {
                return new NotFoundException('No data found for the first period date.');
            }

            // Fetch the basal body temp data from the first period date to the current date
            const currentDate = new Date();
            currentDate.setUTCHours(0, 0, 0, 0);
            const basalBodyTempData = await this.prisma.basalBodyTempMethod.findMany({
                where: {
                    userId: userId,
                    date: {
                        gte: firstPeriodDate.date,
                        lt: currentDate
                    },
                },
                orderBy: {
                    date:'asc'
                }
            });
            
            // filter the high temp days
            const highTempDays = basalBodyTempData.filter(value => value.tempStatus === 'high');
            // If no data is found, return a BadRequestException
            if(!basalBodyTempData || basalBodyTempData.length === 0){
                return new NotFoundException("No data found to determine fertility status.");
            }
            // If the high temp days are less than 3, return 'Fertile today.'
            if (highTempDays.length < 3) {
                return 'Fertile today.';
            }
            // If the high temp days are greater than or equal to 3, return 'Unfertile from the 4th day after the last high temp day until next period.'
            const unfertileStartDate = new Date(highTempDays[2].date);
            unfertileStartDate.setDate(unfertileStartDate.getDate() + 1);
            return `Unfertile from ${unfertileStartDate.toDateString().split('T')[0]} until next period.`;

        } catch (error) {
            return new BadRequestException(error.message);
        }
    }

    async determineTempStatus(userId: string, firstPeriodDate: Date, date: Date, temp: number){ 
        // Fetch the basal body temp data from the first period date to the current date
        const basalBodyTemps = await this.prisma.basalBodyTempMethod.findMany({
            where: {
                userId: userId,
                date: {
                    gte: firstPeriodDate,
                    lt: date
                },
            },
            orderBy: {  
                date: 'asc'
            }
        })
        // Filter the low and high temp and calculate the base line temp
        const lowTempDays = basalBodyTemps.filter(value => value.tempStatus === 'low');
        const highTempDays = basalBodyTemps.filter(value => value.tempStatus === 'high');
        const baseLineTemp = lowTempDays.reduce((acc, curr) => acc + curr.temp, 0) / lowTempDays.length;
        // If the high temp days are 3, return 'noValue'
        if (highTempDays.length === 3){
            return 'noValue';
        }
        // else if the temp a current date is greater than the base line temp + 0.5 or the difference between the temp and base line temp is greater than or equal to 0.2 and the difference between the current date and the first period date is less than 8 days or the difference between the temp and base line temp is less than 0.2 and the high temp days are not empty or the difference between the temp and base line temp is less than or equal to -0.2, return 'invalidTemp'
        else if (temp > baseLineTemp + 0.5 || (Math.abs(temp-baseLineTemp) >= 0.2 && ((date.getTime() - firstPeriodDate.getTime()) / (1000 * 60 * 60 * 24)) < 8) ||((temp-baseLineTemp) < 0.2 && highTempDays.length != 0) || temp - baseLineTemp <= -0.2){
            return 'invalidTemp'
        }
        // else if the temp at the current date is greater than or equal to the base line temp + 0.2, return 'high'
        else if (temp >= baseLineTemp + 0.2){
            return 'high';
        }
        // else return 'low'
        else {
            return 'low';
        }
    }
}