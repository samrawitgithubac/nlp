import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { get } from 'http';
import { PrismaService } from 'src/prisma/prisma.service';
import { CervicalPatientInfoDto } from './dto';

@Injectable()
export class CervicalPatientInfoService {
    constructor(private prisma: PrismaService) {}

    async getCervicalPatientInfos(userId: string) {
        const patientInfos =await this.prisma.cervicalPatientInfo.findMany({
            where: { doctorId: userId },
        });

        if (!patientInfos || patientInfos.length === 0) {
            throw new NotFoundException('Cervical Patient Infos not found');
        }
    }


    async getCervicalPatientInfoById(userId: string, id: string) {
        const patientInfo = await this.prisma.cervicalPatientInfo.findFirst({
            where: { 
                id,
                doctorId: userId,
            },
        });

        if (!patientInfo) {
            throw new NotFoundException('Cervical Patient Info not found');
        }
        return patientInfo;
    }

    async getCervicalPatientInfoByPatientId (userId: string, patientId: string) {
        const patientInfo = await this.prisma.cervicalPatientInfo.findFirst({
            where: { 
                patientId,
                doctorId: userId,
            },
        });

        if (!patientInfo) {
            throw new NotFoundException('Cervical Patient Info not found');
        }
        return patientInfo;

    }

    async createCervicalPatientInfo(userId: string, patientId: string, dto: CervicalPatientInfoDto) {

        const patient = await this.prisma.user.findUnique({
            where: { id: patientId },
            include: {
                AdditionalUserInfo: true,
            }
        });
        if (!patient) {
            throw new NotFoundException('Patient not found');
        }

        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: patientId,
                    doctorId: userId
                }
            }
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }
        // check if cervical patient info already exists for this patient or record number
        const existingInfo = await this.prisma.cervicalPatientInfo.findFirst({
            where: {
            OR: [
                {
                patientId,
                doctorId: userId,
                },
                {
                recordNo: dto.recordNo,
                doctorId: userId,
                },
            ],
            },
        });
        if (existingInfo) {
            throw new ConflictException('Cervical Patient Info already exists for this patient or record number');
        }

        const newPatientInfo = await this.prisma.cervicalPatientInfo.create({
            data: {
                recordNo: dto.recordNo? dto.recordNo : null,
                fullName: dto.fullName? dto.fullName : patient.firstName + ' ' + patient.lastName,
                dob: dto.dob? dto.dob : patient.AdditionalUserInfo.dateOfBirth,
                phoneNo: dto.phoneNo? dto.phoneNo : patient.phoneNo,
                address: dto.address,
                patientId,
                doctorId: userId,
            },
        });
        return newPatientInfo;
    }

    async updateCervicalPatientInfo(userId: string, id: string, dto: CervicalPatientInfoDto) {
        
        const patientInfo = await this.prisma.cervicalPatientInfo.findFirst({
            where: { 
                id,
                doctorId: userId,
            },
        });

        if (!patientInfo) {
            throw new NotFoundException('Cervical Patient Info not found');
        }

        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: patientInfo.patientId,
                    doctorId: userId
                }
            }
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }

        if (dto.recordNo && dto.recordNo !== patientInfo.recordNo) {
            const existingInfo = await this.prisma.cervicalPatientInfo.findFirst({
                where: {
                    recordNo: dto.recordNo,
                    doctorId: userId,
                    id: { not: id },
                },
            });
            if (existingInfo) {
                throw new ConflictException('Cervical Patient Info with this record number already exists');
            }
        }

        const updatedPatientInfo = await this.prisma.cervicalPatientInfo.update({
            where: { id },
            data: { ...dto },
        });
        return updatedPatientInfo;
    }

    async deleteCervicalPatientInfo(userId: string, id: string) {
        const patientInfo = await this.prisma.cervicalPatientInfo.findFirst({
            where: { 
                id,
                doctorId: userId,
            },
        });

        if (!patientInfo) {
            throw new NotFoundException('Cervical Patient Info not found');
        }

        await this.prisma.cervicalPatientInfo.delete({
            where: { id },
        });
        return { message: 'Cervical Patient Info deleted successfully' };
    }
}
