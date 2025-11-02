import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EmailService } from 'src/email/email.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { generateSecureNumericOtp } from 'src/utils/generateSecureNumericOtp';
import { CreatePartnerInfoDto, UpdatePartnerInfoDto } from './dto/partner-mode.dto';

@Injectable()
export class PartnerModeService {
    constructor(private prisma: PrismaService, private mail: EmailService) { }

    async sendCodeToPartner(userId: string, email: string) {
        const partnerRelation = await this.prisma.partnerRelation.findUnique({
            where: { userId },
        });
        if (partnerRelation) {
            throw new ForbiddenException('User already has a partner. To send a new code, please remove the existing partner first.');
        }

        const code = generateSecureNumericOtp();
        const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day from now
        await this.prisma.partnerCode.upsert({
            where: {
                userId_email: {
                    userId,
                    email
                }
            },
            create: {
                userId,
                code,
                email,
                expiresAt: expires,
            },
            update: {
                code,
                email,
                expiresAt: expires,
            },
        });

        const subject = 'Your Partner Code';
        const emailBody = `Your partner code is: ${code}. It will expire in 24 hours.`;
        const response = await this.mail.sendMail(email, subject, emailBody);
        if (!response.accepted.includes(email)) {
            await this.prisma.partnerCode.deleteMany({
                where: { userId },
            });
            throw new BadRequestException('Failed to send partner code email.');
        }
        return { message: 'Partner code sent successfully.' };
    }

    async bePartner(userId: string, code: string) {
        const partnerRelation = await this.prisma.partnerRelation.findUnique({
            where: { partnerId: userId },
        });
        if (partnerRelation) {
            throw new ForbiddenException('User already has a partner. To send a new code, please remove the existing partner first.');
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        const partnerCode = await this.prisma.partnerCode.findFirst({
            where: {
                code,
                email: user.email,
                expiresAt: { gt: new Date() },
            },
        });
        if (!partnerCode) {
            throw new BadRequestException('Invalid or expired partner code.');
        }

        await this.prisma.partnerRelation.create({
            data: {
                userId: partnerCode.userId,
                partnerId: userId,
            },
        });

        await this.prisma.partnerCode.deleteMany({
            where: { userId: partnerCode.userId },
        });
        return { message: 'Partner relationship established successfully.' };
    }

    async getPartnerInfo(userId: string) {
        const partnerRelation = await this.prisma.partnerRelation.findFirst({
            where: {
                OR: [
                    { userId },
                    { partnerId: userId },
                ],
            },
        });
        if (!partnerRelation) {
            throw new NotFoundException('No partner relationship found.');
        }
        const partnerId = partnerRelation.userId === userId ? partnerRelation.partnerId : partnerRelation.userId;
        const partner = await this.prisma.user.findUnique({
            where: { id: partnerId },
            select: {
                email: true,
                firstName: true,
                lastName: true,
                AdditionalUserInfo: {
                    select: {
                        dateOfBirth: true,
                    },
                }
                // add other fields as necessary
            },
        });
        return partner;
    }

    async removePartnerRelation(userId: string) {
        const partnerRelation = await this.prisma.partnerRelation.findFirst({
            where: {
                OR: [
                    { userId: userId },
                    { partnerId: userId }
                ]
            },
        });
        if (!partnerRelation) {
            throw new NotFoundException('No partner relationship found for this user.');
        }
        await this.prisma.partnerRelation.delete({
            where: {
                id: partnerRelation.id
            },
        });
        return { message: 'Partner relationship removed successfully.' };
    }

    async getUserPartnerInfo(userId: string) {
        const partnerInfo = await this.prisma.partner.findUnique({
            where: { userId },
        });
        if (!partnerInfo) {
            throw new NotFoundException('No partner information found for this user.');
        }
        return partnerInfo;
    }

    async createPartnerInfo(userId: string, dto: CreatePartnerInfoDto) {
        const existingPartnerRelation = await this.prisma.partnerRelation.findUnique({
            where: { partnerId: userId },
        });
        if (existingPartnerRelation) {
            throw new ConflictException('User already has a partner. To create a new partner, please remove the existing partner first.');
        }

        const existingPartnerInfo = await this.prisma.partner.findUnique({
            where: { userId },
        })
        if (existingPartnerInfo) {
            throw new ConflictException('Partner information already exists for this user. To create new partner information, please remove the existing one first.');
        }

        const partner = await this.prisma.partner.create({
            data: {
                userId,
                firstName: dto.firstName,
                lastName: dto.lastName,
                dateOfBirth: dto.dateOfBirth,
            },
        });
        return partner;
    }

    async updatePartnerInfo(userId: string, dto: UpdatePartnerInfoDto) {
        const partnerInfo = await this.prisma.partner.findUnique({
            where: { userId },
        });
        if (!partnerInfo) {
            throw new NotFoundException('No partner information found for this user.');
        }
        const updatedPartner = await this.prisma.partner.update({
            where: { userId },
            data: {
                firstName: dto.firstName ?? partnerInfo.firstName,
                lastName: dto.lastName ?? partnerInfo.lastName,
                dateOfBirth: dto.dateOfBirth ?? partnerInfo.dateOfBirth,
            },
        });
        return updatedPartner;
    }

    async deletePartnerInfo(userId: string) {
        const partnerInfo = await this.prisma.partner.findUnique({
            where: { userId },
        });
        if (!partnerInfo) {
            throw new NotFoundException('No partner information found for this user.');
        }
        await this.prisma.partner.delete({
            where: { userId },
        });
        return { message: 'Partner information deleted successfully.' };
    }
}