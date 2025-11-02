import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class InstitutionTypeService {
    constructor( private prisma: PrismaService) {}
    async getAllInstitutionTypes( limit: number=10, cursor?: string) {
        const types = await this.prisma.institutionType.findMany({  
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });

        if (!types || types.length === 0) {
            throw new NotFoundException('No institution types found');
        }

        // determine if there is a next page
        const nextCursor = types.length > limit ? types.pop().id : null;
        return {
            data: types,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async getInstitutionTypeById(id: string) {
        const type = await this.prisma.institutionType.findUnique({
            where: { id }
        });
        if (!type) {
            throw new NotFoundException('Institution type not found');
        }
        return type;
    }

    async getInstitutionTypeByName(name: string, limit: number=10, cursor?: string) {
        const types = await this.prisma.institutionType.findMany({
            where: {
                name: { contains: name, mode: 'insensitive' }
            },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });

        if (!types || types.length === 0) {
            throw new NotFoundException('No institution types found');
        }

        // determine if there is a next page
        const nextCursor = types.length > limit ? types.pop().id : null;
        return {
            data: types,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async createInstitutionType(name: string) {
        const existingType = await this.prisma.institutionType.findUnique({
            where: { name }
        });

        if (existingType) {
            throw new ConflictException('Institution type already exists');
        }

        return await this.prisma.institutionType.create({
            data: { name }
        });
    }

    async updateInstitutionType(id: string, name: string) {
        const existingType = await this.prisma.institutionType.findUnique({
            where: { id }
        });
        if (!existingType) {
            throw new NotFoundException('Institution type not found');
        }

        const duplicateType = await this.prisma.institutionType.findUnique({
            where: { name }
        });
        if (duplicateType && duplicateType.id !== id) {
            throw new ConflictException('Another institution type with this name already exists');
        }
        return this.prisma.institutionType.update({
            where: { id },
            data: { name }
        });
    }

    async deleteInstitutionType(id: string) {
        const type = await this.prisma.institutionType.findUnique({
            where: { id }
        });

        if (!type) {
            throw new NotFoundException('Institution type not found');
        }

        await this.prisma.institutionType.delete({
            where: { id }
        });
        return { message: 'Institution type deleted successfully' };
    }
}
