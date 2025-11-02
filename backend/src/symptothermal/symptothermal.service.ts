import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SymptothermalDto, SymptothermalUpdateDto } from './dto/symptothermal.dto';
import { BasalBodyTempService } from 'src/basal-body-temp/basal-body-temp.service';

@Injectable()
export class SymptothermalService {
    constructor (private prisma: PrismaService){}

    async getSymptothermal (userId: string){
        try {
            // Fetch all standardDays for the user
            const symptothermals = await this.prisma.symptothermalMethod.findMany(
                {
                    where: {
                        userId: userId
                    },
                    orderBy: {
                        date: 'asc'            
                    }
                }
            )
            // if no data found, return not found exception
            if (!symptothermals || symptothermals.length === 0){
                return new NotFoundException('No data found.');
            }
            return symptothermals;
        } catch (error) {
            return new BadRequestException(error.message);     
        }
    }

    async getSymptothermalById (userId: string, symptothermalId: string){
        try {
            // fetch symptothermal by symptothermalId
            const symptothermal = await this.prisma.symptothermalMethod.findUnique(
                {
                    where: {
                        SymptothermalId: symptothermalId,
                        userId: userId
                    }
                }
            )
            // if no data found, return not found exception
            if (!symptothermal){
                return new NotFoundException('No data found.');
            }
            return symptothermal;
        } catch (error) {
            return new BadRequestException(error.message);    
        }
    }

    async createSymptothermal (userId: string, symptothermal: SymptothermalDto){
        try {
            // check if data exists for the user for the date specified
            const existingsymptothermal = await this.prisma.symptothermalMethod.findFirst({
                where: {
                    date: symptothermal.date,
                    userId: userId
                }
            })
            // if data exists, throw error
            if (existingsymptothermal) {
                return new BadRequestException('Data exists for this date.')
            }
            // fetch the latest first period date for the user to compare with the symptothermal date
            const firstPeriodDate = await this.prisma.FirstPeriodDate.findFirst({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'desc', 
                },
            });
            
            const areEqual = (date1: Date, date2: Date): boolean => {
                return (
                    date1.getFullYear() === date2.getFullYear() &&
                    date1.getMonth() === date2.getMonth() &&
                    date1.getDate() === date2.getDate()
                );
            }

            // if firstPeriodDate is equal to the symptothermal date, set tempStatus to low add the data
            if (areEqual(firstPeriodDate.date, new Date(symptothermal.date))){
                const newSymptothermal = await this.prisma.symptothermalMethod.create({
                    data: {
                        ...symptothermal,
                        tempStatus: 'low',
                        userId: userId,
                    }
                })
                return newSymptothermal;
            };
            // check if there is data for the previous day
            const preDays = new Date(new Date(symptothermal.date).getTime() - 1 * 24 * 60 * 60 * 1000);
            const preSymptothermal = await this.prisma.symptothermalMethod.findFirst({
                where: {
                    date: preDays,
                    userId: userId
                }
            });
            // if no data found for the previous day, throw error
            if (!preSymptothermal){
                return new BadRequestException('No data found for the previous day.');
            }
            // determine tempStatus
            const tempStatus = await this.determineTempStatus(userId,firstPeriodDate.date, new Date(symptothermal.date), symptothermal.temp);
            // if tempStatus is invalid, throw error
            if (tempStatus === 'invalidTemp'){
                return new BadRequestException('Invalid temperature.');
            }

            // add the symptothermal data
            const newSymptothermal = await this.prisma.symptothermalMethod.create({
                data: {
                    ...symptothermal,
                    tempStatus: tempStatus,
                    userId: userId
                }
            });
            return newSymptothermal;
        } catch (error) {
            return new BadRequestException(error.message);  
        }
    }

    async updateSymptothermal (userId: string, symptothermalId: string, symptothermal: SymptothermalUpdateDto){
        try {
            // check if data exists for the user for the symptothermalId
            const existingSymptothermal = await this.prisma.symptothermalMethod.findFirst({
                where: {
                    SymptothermalId: symptothermalId,
                    userId: userId
                }
            })
            // if no data found, return not found exception
            if (!existingSymptothermal){
                return new NotFoundException('No data found.');
            }
            // fetch the latest first period date for the user to compare with the symptothermal date
            const firstPeriodDate = await this.prisma.FirstPeriodDate.findFirst({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'desc', 
                },
            });

            const areEqual = (date1: Date, date2: Date): boolean => {
                return (
                    date1.getFullYear() === date2.getFullYear() &&
                    date1.getMonth() === date2.getMonth() &&
                    date1.getDate() === date2.getDate()
                );
            }

            // if firstPeriodDate is equal to the symptothermal date, set tempStatus to low and update the data
            if (areEqual(firstPeriodDate.date, existingSymptothermal.date)){
                const updatedBasalBodyTemp = await this.prisma.symptothermalMethod.update({
                    where:{
                        SymptothermalId: symptothermalId,
                    },
                    data: {
                        ...symptothermal,
                        tempStatus: 'low',
                        userId: userId,
                    }
                })
                return updatedBasalBodyTemp;
            };
            // determine tempStatus
            const tempStatus = await this.determineTempStatus(userId,firstPeriodDate.date, existingSymptothermal.date, symptothermal.temp);
            // if tempStatus is invalid, throw error
            if (tempStatus === 'invalidTemp'){
                return new BadRequestException('Invalid temperature.');
            }
    
            // update the symptothermal data
            const updatedSymptothermal = await this.prisma.symptothermalMethod.update({
                where: {
                    SymptothermalId: symptothermalId,
                },
                data: {
                    ...symptothermal,
                    tempStatus: tempStatus,
                }
            });
            return updatedSymptothermal;
        } catch (error) {
            return new BadRequestException(error.message);     
        }
    }

    async deleteSymptothermal (userId: string, symptothermalId: string){
        try {
            // check if data exists for the user for the symptothermalId
            const symptothermal = await this.prisma.symptothermalMethod.findUnique({
                where: {
                    SymptothermalId: symptothermalId,
                    userId: userId
                }
            });
            // if no data found, return not found exception
            if (!symptothermal) {
                return new NotFoundException('No data found.');
            }
            // delete the symptothermal data
            const deletedSymptothermal = await this.prisma.symptothermalMethod.delete({
                where: {
                    SymptothermalId: symptothermalId,
                    userId: userId
                }
            });
            return deletedSymptothermal;
        } catch (error) {
            return new BadRequestException(error.message);        
        }
    }

    async getFertilityStatus (userId: string){
        try {
            // fetch the symptothermal data for the user for the current date
            const currentDate = new Date();
            currentDate.setUTCHours(0,0,0,0);
            const symptothermal = await this.prisma.symptothermalMethod.findFirst({
                where: {
                    date: currentDate,
                    userId: userId
                }
            })
            // if no data found, return not found exception
            if (!symptothermal){
                return new NotFoundException('No data found for today.');
            }
            // check if the user is fertile today based on cerSecStatus or bleedingStatus
            if (symptothermal.cerSecStatus || symptothermal.bleedingStatus){
                return 'Fertile Today';
            }
            // fetch the latest first period date for the user
            const firstPeriodDate = await this.prisma.FirstPeriodDate.findFirst({
                where: {
                    userId: userId
                },
                orderBy: {
                    date: 'desc', 
                },
            });
            // if no data found, return not found exception
            if (!firstPeriodDate){
                return new NotFoundException('No firstPeriodDate data found.');
            }
            // fetch the symptothermal data for the user from the first period date
            const symptothermalData = await this.prisma.symptothermalMethod.findMany({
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
            // determine the peak day based on symptoms
            var peakDay: Date;
            for (let i = 0; i < symptothermalData.length; i++){
                if (symptothermalData[i].cerSecStatus && !(symptothermalData[i].bleedingStatus) && !(symptothermalData[i + 1].cerSecStatus)){
                    peakDay = symptothermalData[i].date;
                }
            }
            // filter the high temp days
            const hignTempDays = symptothermalData.filter((data) => data.tempStatus === 'high');
            // if high temp days are less than 3, peak day is undefined, and cerSecStatus for the current date is false return not fertile.
            if (hignTempDays.length < 3 && peakDay === undefined && !symptothermal.cerSecStatus){
                return 'Not fertile today but not for two consecutive days.';
            }
            // else return the not fertile from the next day of peak day or the last high temp day upto the next period.
            const nextDay = (date: Date) => {
                const newDate = new Date(date);
                newDate.setDate(newDate.getDate() + 1);
                return newDate;
            };
            return `Not fertile from ${hignTempDays[2].date > peakDay ? nextDay(hignTempDays[2].date).toDateString() : nextDay(peakDay).toDateString()} until next period.`;
        } catch (error) {
            return new BadRequestException(error.message);    
        }
    }

    async determineTempStatus(userId: string, firstPeriodDate: Date, date: Date, temp: number){ 
        // Fetch the basal body temp data from the first period date to the current date
        const symptothermalData = await this.prisma.symptothermalMethod.findMany({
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
        const lowTempDays = symptothermalData.filter(value => value.tempStatus === 'low');
        const highTempDays = symptothermalData.filter(value => value.tempStatus === 'high');
        const baseLineTemp = lowTempDays.reduce((acc, curr) => acc + curr.temp, 0) / lowTempDays.length;
        // If the high temp days are 3, return 'noValue'
        if (highTempDays.length === 3){
            return 'noValue';
        }
        // else if the temp a current date is greater than the base line temp + 0.5 or the difference between the temp and base line temp is greater than or equal to 0.2 and the difference between the current date and the first period date is less than 8 days or the difference between the temp and base line temp is less than 0.2 and the high temp days are not empty or the difference between the temp and base line temp is less than or equal to -0.2, return 'invalidTemp'
        else if (temp > baseLineTemp + 0.5 || ((temp-baseLineTemp) >= 0.2 && ((date.getTime() - firstPeriodDate.getTime()) / (1000 * 60 * 60 * 24)) < 8) ||((temp-baseLineTemp) < 0.2 && highTempDays.length != 0) || temp - baseLineTemp <= -0.2){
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
