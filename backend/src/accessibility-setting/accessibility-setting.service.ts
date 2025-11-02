import { ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AccessibilitySettingDto } from './dto';
import { assert } from 'console';

@Injectable()
export class AccessibilitySettingService {
    constructor(private prisma: PrismaService) {}

    async getAccessibilitySettings(userId: string) {
        try {
            // fetch data based on userId
            const accessibilitySetting = await this.prisma.accessibilitySettings.findFirst({
                where: {
                    userId: userId
                }
            });
            // if no data found, return not found exception
            if (!accessibilitySetting) {
                return new NotFoundException('No data found.');
            }
            return accessibilitySetting;
        } catch (error) {
            console.error(error)
            return new InternalServerErrorException(error.message);   
        }
    }

    async createAccessibilitySetting(userId: string, accessibilitySettingDto: AccessibilitySettingDto) {
        try {
            // check if data already exists
            const existingAccessibilitySetting = await this.prisma.accessibilitySettings.findFirst({
                where: {    
                    userId: userId
                }
            });
            if (existingAccessibilitySetting) {
                return new ForbiddenException('Data already exists');
            }
            // create new data
            const newAccessibilitySetting = await this.prisma.accessibilitySettings.create({
                data: {
                    ...accessibilitySettingDto,
                    user: { connect: { id: userId } }
                }
            });
            return newAccessibilitySetting;
        } catch (error) {
            return new InternalServerErrorException(error.message);
            
        }
    }

    async updateAccessibilitySetting(userId: string, accessibilitySettingDto: AccessibilitySettingDto) {
       try {
        // Check if the data exists
        const accessibilitySetting = await this.prisma.accessibilitySettings.findFirst({
            where: {
                userId: userId
            }
        });
        if (!accessibilitySetting){
            return new NotFoundException('No data found.');
        }
        // Update accessbility setting
        return await this.prisma.accessibilitySettings.update({
            where: {
                userId: userId,
            },
            data: accessibilitySettingDto
        });
       } catch (error) {
           return new InternalServerErrorException(error.message);
       }
    }

    async deleteAccessibilitySetting(userId: string) {
        try {
            // Check if the data exists
            const accessibilitySetting = await this.prisma.accessibilitySettings.findFirst({
                where: {
                    userId: userId
                }
            });
            if (!accessibilitySetting){
                return new NotFoundException('No data found.');
            }
            return await  this.prisma.accessibilitySettings.delete({
                where: {
                    userId: userId,
                }
            });
        } catch (error) {
            return new InternalServerErrorException(error.message);
        }
    }
}
