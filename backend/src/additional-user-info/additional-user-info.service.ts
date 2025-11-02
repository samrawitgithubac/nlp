import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AdditionalUserInfoDto, RequiredUserInfo } from './dto';
import { User } from '@prisma/client';
import { ApprovalStatus, Mode, Sex } from 'src/auth/enum';
import { connect } from 'http2';

@Injectable()
export class AdditionalUserInfoService {
    constructor(private prisma: PrismaService) { }

    async createAdditionalUserInfo(userId: string, dto: AdditionalUserInfoDto) {
        const existingInfo = await this.prisma.additionalUserInfo.findUnique({
            where: { userId },
        });
        if (existingInfo) {
            throw new ConflictException('Additional user info already exists for this user');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { sex: true },
        });

        const requiredFieldsMissing = []
        if (user.sex.type === Sex.female) {
            dto.dob ? null : requiredFieldsMissing.push('dateOfBirth');
            dto.maritalStatus ? null : requiredFieldsMissing.push('maritalStatus');
        }
        if (requiredFieldsMissing.length > 0) {
            throw new BadRequestException(`Missing required fields for female user: ${requiredFieldsMissing.join(', ')}`);
        }      
        
        const existingMaritalStatus = dto.maritalStatus
            ? await this.prisma.maritalStatus.findUnique({
                where: { type: dto.maritalStatus },
            })
            : null;
        if (dto.maritalStatus && !existingMaritalStatus) {
            throw new BadRequestException('Invalid marital status');
        }

        return this.prisma.additionalUserInfo.create({
            data: {
                dateOfBirth: dto.dob,
                maritalStatus: {connect: { type:dto.maritalStatus }},
                user: { connect: { id: userId } },
            },
        });

    }

    async createRequiredUserInfo(userId: string, dto: RequiredUserInfo) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { sex: true },
        });
        if (user.sex) {
            throw new ConflictException('User info already exists for this user');
        }
        
        return await this.prisma.user.update({
            where: { id: userId },
            data: {
                sex: { connect: { type: dto.sex } },
                religion: dto.religion ? { connect: { type: dto.religion } } : undefined,
            },
        });
    }

}

