import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ForbiddenException,
  } from '@nestjs/common';
  import * as Multer from 'multer';
  import { PrismaService } from '../prisma/prisma.service';
  import { CreateDocumentDto, UpdateStatusDto } from './dto/verification.dto';
  
  @Injectable()
  export class VerificationService {
    constructor(private readonly prisma: PrismaService) {}
  
    async submitDocument(userId: string, file: Multer.File, dto: CreateDocumentDto) {
      if (!file) {
        throw new BadRequestException('File is required');
      }
  
      const staff = await this.prisma.medicalStaff.findUnique({
        where: { userId },
        include: { status: true },
      });
  
      if (!staff) {
        throw new ForbiddenException('User is not a medical staff member');
      }
  
      if (staff.status.name !== 'pending') {
        console.log(staff.status.name);
        throw new BadRequestException('Documents can only be submitted while in pending status');
      }
  
      const document = await this.prisma.verificationDocument.create({
        data: {
          medicalStaffId: staff.id,
          documentType: dto.documentType,
          fileUrl: file.path, // Store the file path (from Multer)
          description: dto.description,
        },
      });
  
      return { message: 'Document submitted successfully', document };
    }
  
    async getPendingStaff(profession?: string) {
      const pendingStaff = await this.prisma.medicalStaff.findMany({
        where:{status:{name:'pending'}, profession:{name:profession}},
        include: {
          user: { select: { firstName: true, lastName: true, email: true , id: true} },
          profession: true,
          documents: true,
        },
      })
      return pendingStaff;
      // return this.prisma.medicalStaff.findMany({
      //   where,
      //   include: {
      //     user: { select: { firstName: true, lastName: true, email: true } },
      //     profession: true,
      //     documents: true,
      //   },   
      // });
    }
  
    async getStaffDocuments(staffId: string) {
      const staff = await this.prisma.medicalStaff.findUnique({
        where: { id: staffId },
        include: { documents: true },
      });
  
      if (!staff) {
        throw new NotFoundException('Staff not found');
      }
  
      return staff.documents;
    }
  
    async updateStatus(staffId: string, dto: UpdateStatusDto) {
      const staff = await this.prisma.medicalStaff.findUnique({
        where: { id: staffId },
        include: { status: true },
      });
  
      if (!staff) {
        throw new NotFoundException('Staff not found');
      }
  
      if (staff.status.name !== 'pending') {
        throw new BadRequestException('Staff is not in pending status');
      }
  
      const updatedStaff = await this.prisma.medicalStaff.update({
        where: { id: staffId },
        include:{status:true},
        data: { status: { connect: { name: dto.status } } },
      });
      if (!updatedStaff) {
        throw new NotFoundException('Staff not found');
      }
      if (updatedStaff.status.name !== dto.status) {
        throw new BadRequestException('Status not updated');
      }
  
      return { message: 'Status updated successfully', staff: updatedStaff };
    }
  }