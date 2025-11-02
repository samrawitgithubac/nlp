import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class MaritalStatusService {
    constructor(private prisma: PrismaService) { }

    async getAllMaritalStatuses(limit: number=10, cursor?: string) {
        const statuses = await this.prisma.maritalStatus.findMany(
            {
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
            }
        );
        
        if (!statuses || statuses.length === 0) {
            throw new NotFoundException('No marital statuses found');
        }

        // determine if there is a next page
        const nextCursor = statuses.length > limit ? statuses.pop().id : null;
        return {
            data: statuses,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async getMaritalStatusById(id: string) {
        const status = await this.prisma.maritalStatus.findUnique({
            where: { id }
        });

        if (!status) {
            throw new NotFoundException('Marital status not found');
        }
        return status;
    }

    async getMaritalStatusByType(type: string, limit: number=10, cursor?: string) {
        const statuses = await this.prisma.maritalStatus.findMany({
            where: {
                type: { contains: type, mode: 'insensitive' }
            },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        }); 

        if (!statuses || statuses.length === 0) {
            throw new NotFoundException('No marital statuses found');
        }

        // determine if there is a next page
        const nextCursor = statuses.length > limit ? statuses.pop().id : null;
        return {
            data: statuses,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async createMaritalStatus(type: string) {
        const existingStatus = await this.prisma.maritalStatus.findUnique({
            where: { type }
        });
        if (existingStatus) {
            throw new ConflictException('Marital status with this type already exists');
        }

        return this.prisma.maritalStatus.create({
            data: { type }
        });
    }

    async updateMaritalStatus(id: string, type: string) {
        const existingStatus = await this.prisma.maritalStatus.findUnique({
            where: { id }
        });

        if (!existingStatus) {
            throw new NotFoundException('Marital status not found');
        }

        const statusWithSameType = await this.prisma.maritalStatus.findUnique({
            where: { type }
        });

        if (statusWithSameType && statusWithSameType.id !== id) {
            throw new ConflictException('Another marital status with this type already exists');
        }

        return this.prisma.maritalStatus.update({
            where: { id },
            data: { type }
        });
    }

    async deleteMaritalStatus(id: string) {
        const existingStatus = await this.prisma.maritalStatus.findUnique({
            where: { id }
        });
        if (!existingStatus) {
            throw new NotFoundException('Marital status not found');
        }

        await this.prisma.maritalStatus.delete({
            where: { id }
        });
        return { message: 'Marital status deleted successfully' };
    }
}
