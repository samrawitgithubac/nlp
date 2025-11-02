import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CervicalRequestService {
    constructor(private prisma: PrismaService) {}

    async sendCervicalRequest( senderId: string, receiverId: string ) {

        // Check if a request already exists between the sender and receiver
        const existingRequest = await this.prisma.cervicalRequest.findUnique({
            where: {
                senderId_receiverId: {
                    senderId,
                    receiverId,
                }
            }
        });

        if (existingRequest) {
            throw new ForbiddenException('Cervical request already sent to this doctor');
        }

        // Verify that the receiver is a doctor
        const doctor = await this.prisma.user.findUnique({
            where: { id: receiverId },
            include: {
                MedicalStaff: {
                    select: { profession: true }
                }
            }
        });
        if (!doctor || doctor.MedicalStaff.profession.name.toLowerCase() !== 'doctor') {
            throw new ForbiddenException('Receiver must be a valid doctor');
        }

        // Create the cervical request
        await this.prisma.cervicalRequest.create({
            data: {
                senderId,
                receiverId,
                status: 'PENDING'
            }
        });

        return { message: `Cervical request sent from to Dr. ${doctor.firstName} ${doctor.lastName}` };
    }

    async getSentCervicalRequests(userId: string) {
        const sendRequests = this.prisma.cervicalRequest.findMany({
            where: { senderId: userId },
            include: {
                receiver: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true
                    }
                }
            }
        });

        if (!sendRequests) {
            throw new NotFoundException('No cervical requests found');
        }

        return sendRequests;
    }

    async deleteCervicalRequest(requestId: string, userId: string) {
        const request = await this.prisma.cervicalRequest.findUnique({
            where: { id: requestId }
        });
        if (!request) {
            throw new NotFoundException('Cervical request not found');
        }
        if (request.senderId !== userId) {
            throw new ForbiddenException('You are not authorized to delete this request');
        }
        await this.prisma.cervicalRequest.delete({
            where: { id: requestId }
        });
        return { message: 'Cervical request deleted successfully' };
    }

    async sendCervicalRequestResponse( requestId: string, userId: string, status: string ) {
        const request = await this.prisma.cervicalRequest.findUnique({
            where: { id: requestId }
        });

        if (!request) {
            throw new NotFoundException('Cervical request not found');
        }

        if (request.receiverId !== userId) {
            throw new ForbiddenException('You are not authorized to respond to this request');
        }

        if (request.status !== 'PENDING') {
            throw new ForbiddenException('This request has already been responded to');
        }

        await this.prisma.cervicalRequest.update({
            where: { id: requestId },
            data: { status }
        });

        if (status === 'ACCEPTED') {
            await this.prisma.cervicalPatientDoctorRelation.create({
                data: {
                    patientId: request.senderId,
                    doctorId: request.receiverId
                }
            })
        }
        
        return { message: `Cervical request has been ${status.toLowerCase()}` };
    }

    async getReceivedCervicalRequests(userId: string) {
        const receivedRequests = this.prisma.cervicalRequest.findMany({
            where: { receiverId: userId },
            include: {
                sender: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true
                    }
                }
            }
        });

        if (!receivedRequests) {
            throw new NotFoundException('No cervical requests found');
        }

        return receivedRequests;
    }

    async getCervicalRelationsForPatient(userId: string) {
        const relations = this.prisma.cervicalPatientDoctorRelation.findMany({
            where: {
                patientId: userId
            },
            include: {
                doctor: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true
                    }
                }
            }
        }); 
        if (!relations) {
            throw new NotFoundException('No cervical relations found');
        }
        return relations;
    }

    async getCervicalRelationsForDoctor(userId: string) {
        const relations = this.prisma.cervicalPatientDoctorRelation.findMany({
            where: {
                doctorId: userId
            },
            include: {
                patient: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true
                    }
                }
            }
        }); 
        if (!relations) {
            throw new NotFoundException('No cervical relations found');
        }
        return relations;
    }

    async deleteCervicalRelationFromPatientSide(userId: string, doctorId: string) {
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: {
                patientId_doctorId: {
                    patientId: userId,
                    doctorId: doctorId
                }
            }
        });
        if (!relation) {
            throw new NotFoundException('Cervical relation not found');
        }
        return this.prisma.cervicalPatientDoctorRelation.delete({
            where: { id: relation.id }
        });
    }

    async deleteCervicalRelationFromDoctorSide(userId: string, patientId: string) {
        const relation = await this.prisma.cervicalPatientDoctorRelation.findUnique({
            where: { 
                patientId_doctorId: {
                    patientId: patientId,
                    doctorId: userId
                }
             }
        });
        if (!relation) {
            throw new NotFoundException('Cervical relation not found');
        }
        return this.prisma.cervicalPatientDoctorRelation.delete({
            where: { id: relation.id }
        });
    }
}
