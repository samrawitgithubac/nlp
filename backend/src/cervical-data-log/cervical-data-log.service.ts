import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CarePlanDto, CreateGyneHistoryDto, ScreeningDetailsDto, ScreeningResultDto, UpdateCarePlanDto, UpdateGyneHistoryDto, UpdateScreeningDetailsDto, UpdateScreeningResultDto } from './dto';
import { connect } from 'http2';

@Injectable()
export class CervicalDataLogService {
    constructor(private prisma: PrismaService) { }

    async getCervicalDataLogs(userId: string, patientInfoId: string) {
        const dataLogs = await this.prisma.gynecologicHistory.findMany({
            where: {
                patientInfoId,
                patientInfo: {
                    doctorId: userId
                }
            },
            orderBy: { createdAt: 'desc' },
        });

        if (!dataLogs || dataLogs.length === 0) {
            throw new NotFoundException('No cervical data logs found for this patient info');
        }

        return dataLogs;
    }

    async getCervicalDataLogById(userId: string, id: string) {
        const dataLog = await this.prisma.gynecologicHistory.findFirst({
            where: {
                id,
                patientInfo: {
                    doctorId: userId
                }
            },
            include: {
                patientInfo: true,
                screeningDetails: true,
                results: true,
                carePlan: true,
            }
        });

        if (!dataLog) {
            throw new NotFoundException('Cervical data log not found');
        }

        return dataLog;
    }

    async getCervicalDataLogsByPatientId(patientId: string) {
        const dataLogs = await this.prisma.gynecologicHistory.findMany({
            where: {
                patientInfo: {
                    patientId
                }
            },
            orderBy: { createdAt: 'desc' },
        });

        if (!dataLogs || dataLogs.length === 0) {
            throw new NotFoundException('No cervical data logs found for this patient');
        }
        return dataLogs;
    }

    async getCervicalDataLogByIdForPatient(patientId: string, id: string) {
        const dataLog = await this.prisma.gynecologicHistory.findFirst({
            where: {
                id,
                patientInfo: {
                    patientId
                }
            },
            include: {
                patientInfo: true,
                screeningDetails: true,
                results: true,
                carePlan: true,
            }
        });

        if (!dataLog) {
            throw new NotFoundException('Cervical data log not found');
        }

        return dataLog;
    }

    async createCervicalDataLog(userId: string, patientInfoId: string, dto: CreateGyneHistoryDto) {
        // Check if patient info exists and belongs to the doctor
        const patientInfo = await this.prisma.cervicalPatientInfo.findFirst({
            where: {
                id: patientInfoId,
                doctorId: userId
            }
        });

        if (!patientInfo) {
            throw new NotFoundException('Cervical patient info not found');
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


        const dataLog = await this.prisma.gynecologicHistory.create({
            data: {
                ...dto,
                patientInfoId,
                screeningDetails: dto.screeningDetails ? {
                    create: { ...dto.screeningDetails }
                } : undefined,
                results: dto.results ? {
                    create: { ...dto.results }
                } : undefined,
                carePlan: dto.carePlan ? {
                    create: { ...dto.carePlan }
                } : undefined,
            },
            include: {
                screeningDetails: true,
                results: true,
                carePlan: true,
            }
        });

        return dataLog;
    }

    async updateCervicalDataLog(userId: string, id: string, dto: UpdateGyneHistoryDto) {
        // Check if data log exists and belongs to the doctor
        const existingLog = await this.prisma.gynecologicHistory.findFirst({
            where: {
                id,
                patientInfo: {
                    doctorId: userId
                }
            },
            include: {
                patientInfo: true,
            }
        });

        if (!existingLog) {
            throw new NotFoundException('Cervical data log not found');
        }

        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingLog.patientInfo.patientId,
                    doctorId: userId
                }
            }
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }

        // check if patientInfoId is being updated, if so, verify the new patientInfoId
        if (dto.patientInfoId && dto.patientInfoId !== existingLog.patientInfoId) {
            const newPatientInfo = await this.prisma.cervicalPatientInfo.findFirst({
                where: {
                    id: dto.patientInfoId,
                    doctorId: userId
                }
            });

            if (!newPatientInfo) {
                throw new NotFoundException('New cervical patient info not found');
            }

            // check if cervical relation exists between doctor and patient still
            const newRelation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
                where: {
                    patientId_doctorId: {
                        patientId: newPatientInfo.patientId,
                        doctorId: userId
                    }
                }
            });
            if (!newRelation) {
                throw new ForbiddenException('No cervical relation found between doctor and patient for the new patient info');
            }
        }


        const dataLog = await this.prisma.gynecologicHistory.update({
            where: { id },
            data: {
                ...dto,
                screeningDetails: dto.screeningDetails ? {
                    upsert: {
                        create: {
                            testType: dto.screeningDetails.testType,
                            sampleSource: dto.screeningDetails.sampleSource,
                            procedure: dto.screeningDetails.procedure,
                        },
                        update: {
                            testType: dto.screeningDetails.testType,
                            sampleSource: dto.screeningDetails.sampleSource,
                            procedure: dto.screeningDetails.procedure,
                        }
                    }
                } : undefined,
                results: dto.results && dto.results.cytology ? {
                    upsert: {
                        create: {
                            resultDate: dto.results.resultDate,
                            cytology: dto.results.cytology,
                            abnormalType: dto.results.abnormalType,
                            abnormalOther: dto.results.abnormalOther,
                            hpvPositive: dto.results.hpvPositive,
                            hpvType: dto.results.hpvType,
                            comments: dto.results.comments,
                        },
                        update: {
                            resultDate: dto.results.resultDate,
                            cytology: dto.results.cytology,
                            abnormalType: dto.results.abnormalType,
                            abnormalOther: dto.results.abnormalOther,
                            hpvPositive: dto.results.hpvPositive,
                            hpvType: dto.results.hpvType,
                            comments: dto.results.comments,
                        }
                    }
                } : undefined,
                carePlan: dto.carePlan && dto.carePlan.planType ? {
                    upsert: {
                        create: {
                            planType: dto.carePlan.planType,
                            repeatMonths: dto.carePlan.repeatMonths,
                            colposcopyDate: dto.carePlan.colposcopyDate,
                            biopsyDate: dto.carePlan.biopsyDate,
                            treatment: dto.carePlan.treatment,
                            other: dto.carePlan.other,
                        },
                        update: {
                            planType: dto.carePlan.planType,
                            repeatMonths: dto.carePlan.repeatMonths,
                            colposcopyDate: dto.carePlan.colposcopyDate,
                            biopsyDate: dto.carePlan.biopsyDate,
                            treatment: dto.carePlan.treatment,
                            other: dto.carePlan.other,
                        }
                    }
                } : undefined,
            },
            include: {
                screeningDetails: true,
                results: true,
                carePlan: true,
            }
        });
        return dataLog;
    }

    async deleteCervicalDataLog(userId: string, id: string) {
        // Check if data log exists and belongs to the doctor
        const existingLog = await this.prisma.gynecologicHistory.findFirst({
            where: {
                id,
                patientInfo: {
                    doctorId: userId
                }
            }
        });

        if (!existingLog) {
            throw new NotFoundException('Cervical data log not found');
        }

        await this.prisma.gynecologicHistory.delete({
            where: { id }
        });

        return { message: 'Cervical data log deleted successfully' };
    }

    async createServicalDetails(userId: string, gyneHistoryId: string, dto: ScreeningDetailsDto) {
        const existingLog = await this.prisma.gynecologicHistory.findFirst({
            where: {
                id: gyneHistoryId,
                patientInfo: {
                    doctorId: userId
                }
            },
            include: {
                patientInfo: true,
            }
        });
        if (!existingLog) {
            throw new NotFoundException('Cervical data log not found');
        }

        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingLog.patientInfo.patientId,
                    doctorId: userId
                }
            },
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }

        const screeningDetails = await this.prisma.screeningDetails.create({
            data: {
                ...dto,
                gyneHistory: {connect : { id: gyneHistoryId } },
            }
        });

        return screeningDetails;

    }

    async UpdateServicalDetails(userId: string, screeningDetailsId: string, dto: UpdateScreeningDetailsDto) {
        const existingDetails = await this.prisma.screeningDetails.findFirst({
            where: {
                id: screeningDetailsId,
                gyneHistory: {
                    patientInfo: {
                        doctorId: userId
                    }
                }
            },
            include: {
                gyneHistory: {
                    include: {
                        patientInfo: true,
                    }
                }
            }
        });
        if (!existingDetails) {
            throw new NotFoundException('Screening details not found');
        }
        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {   
                    patientId: existingDetails.gyneHistory.patientInfo.patientId,
                    doctorId: userId
                }
            },
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }
        const screeningDetails = await this.prisma.screeningDetails.update({
            where: { id: screeningDetailsId },
            data: { ...dto }
        });
        return screeningDetails;

    }

    async deleteScreeningDetails(userId: string, screeningDetailsId: string) {
        const existingDetails = await this.prisma.screeningDetails.findFirst({
            where: {
                id: screeningDetailsId,
                gyneHistory: {
                    patientInfo: {
                        doctorId: userId
                    }
                }
            },
            include: {
                gyneHistory: {
                    include: {
                        patientInfo: true,
                    }
                }
            }
        });
        if (!existingDetails) {
            throw new NotFoundException('Screening details not found');
        }
        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingDetails.gyneHistory.patientInfo.patientId,
                    doctorId: userId
                }
            },
        }); 
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }
        await this.prisma.screeningDetails.delete({
            where: { id: screeningDetailsId }
        });
        return { message: 'Screening details deleted successfully' };
    }

    async createServicalResults(userId: string, gyneHistoryId: string, dto: ScreeningResultDto) {
        const existingLog = await this.prisma.gynecologicHistory.findFirst({
            where: {
                id: gyneHistoryId,
                patientInfo: {
                    doctorId: userId
                }
            },  
            include: {
                patientInfo: true,
            }
        }); 
        if (!existingLog) {
            throw new NotFoundException('Cervical data log not found');
        }   
        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingLog.patientInfo.patientId,
                    doctorId: userId
                }
            },
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }   
        const screeningResults = await this.prisma.screeningResult.create({
            data: {
                ...dto,
                gyneHistory: { connect: { id: gyneHistoryId } },
            }
        }); 
        return screeningResults; 
    }

    async UpdateServicalResults(userId: string, screeningResultId: string, dto: UpdateScreeningResultDto) {
        const existingResult = await this.prisma.screeningResult.findFirst({
            where: {
                id: screeningResultId,
                gyneHistory: {
                    patientInfo: {
                        doctorId: userId
                    }
                }
            },  
            include: {
                gyneHistory: {
                    include: {
                        patientInfo: true,
                    }
                }
            }
        });
        if (!existingResult) {
            throw new NotFoundException('Screening result not found');
        }
        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingResult.gyneHistory.patientInfo.patientId,
                    doctorId: userId
                }
            },
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }
        const screeningResult = await this.prisma.screeningResult.update({
            where: { id: screeningResultId },
            data: { ...dto }
        });
        return screeningResult;
    }

    async deleteScreeningResults(userId: string, screeningResultId: string) {
        const existingResult = await this.prisma.screeningResult.findFirst({
            where: {    
                id: screeningResultId,
                gyneHistory: {
                    patientInfo: {
                        doctorId: userId
                    }
                }
            },
            include: {
                gyneHistory: {
                    include: {
                        patientInfo: true,
                    }
                }
            }
        });
        if (!existingResult) {
            throw new NotFoundException('Screening result not found');
        }
        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingResult.gyneHistory.patientInfo.patientId,
                    doctorId: userId
                }
            },
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }
        await this.prisma.screeningResult.delete({
            where: { id: screeningResultId }
        });
        return { message: 'Screening result deleted successfully' };
    }

    async createServicalCarePlan(userId: string, gyneHistoryId: string, dto: CarePlanDto) {
        const existingLog = await this.prisma.gynecologicHistory.findFirst({
            where: {
                id: gyneHistoryId,
                patientInfo: {
                    doctorId: userId
                }
            },
            include: {
                patientInfo: true,
            }
        });
        if (!existingLog) {
            throw new NotFoundException('Cervical data log not found');
        }
        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingLog.patientInfo.patientId,
                    doctorId: userId
                }
            },
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }
        const carePlan = await this.prisma.carePlan.create({
            data: {
                ...dto,
                gyneHistory: { connect: { id: gyneHistoryId } },
            }
        });
        return carePlan;
    }

    async UpdateServicalCarePlan(userId: string, carePlanId: string, dto: UpdateCarePlanDto) {
        const existingCarePlan = await this.prisma.carePlan.findFirst({
            where: {
                id: carePlanId,
                gyneHistory: {
                    patientInfo: {
                        doctorId: userId
                    }
                }   
            },
            include: {
                gyneHistory: {
                    include: {
                        patientInfo: true,
                    }
                }
            }
        });
        if (!existingCarePlan) {
            throw new NotFoundException('Care plan not found');
        }
        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingCarePlan.gyneHistory.patientInfo.patientId,
                    doctorId: userId
                }
            },
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }
        const carePlan = await this.prisma.carePlan.update({
            where: { id: carePlanId },
            data: { ...dto }
        });
        return carePlan;
    }

    async deleteCarePlan(userId: string, carePlanId: string) {
        const existingCarePlan = await this.prisma.carePlan.findFirst({
            where: {    
                id: carePlanId,
                gyneHistory: {
                    patientInfo: {
                        doctorId: userId
                    }
                }
            },
            include: {
                gyneHistory: {
                    include: {
                        patientInfo: true,
                    }
                }
            }
        });
        if (!existingCarePlan) {
            throw new NotFoundException('Care plan not found');
        }
        // check if cervical relation exists between doctor and patient still
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: existingCarePlan.gyneHistory.patientInfo.patientId,
                    doctorId: userId
                }
            },
        });
        if (!relation) {
            throw new ForbiddenException('No cervical relation found between doctor and patient');
        }   
        await this.prisma.carePlan.delete({
            where: { id: carePlanId }
        });
        return { message: 'Care plan deleted successfully' };
    }
}

