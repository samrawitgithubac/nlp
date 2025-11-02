import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ReligionService {
    constructor(private prisma: PrismaService) { }

    async getAllReligions(limit: number=10, cursor?: string) {
        const religions = await this.prisma.religion.findMany(
            {
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
            }
        );
        if (!religions || religions.length === 0) {
            throw new NotFoundException('No religions found');
        }

        // determine if there is a next page
        const nextCursor = religions.length > limit ? religions.pop().id : null;
        return {
            data: religions,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async getReligionById(id: string) {
        const religion = await this.prisma.religion.findUnique({
            where: { id }
        });

        if (!religion) {
            throw new NotFoundException('Religion not found');
        }
        return religion;
    }

    async getReligionByName(type: string, limit: number=10, cursor?: string) {
        const religions = await this.prisma.religion.findMany({
            where: {
                type: { contains: type, mode: 'insensitive' }
            },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });

        if (!religions || religions.length === 0) {
            throw new NotFoundException('No religions found');
        }

        // determine if there is a next page
        const nextCursor = religions.length > limit ? religions.pop().id : null;
        return {
            data: religions,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async createReligion(type: string) {
        const existingReligion = await this.prisma.religion.findUnique({
            where: { type }
        });
        if (existingReligion) {
            throw new ConflictException('Religion with this type already exists');  
        }

        return this.prisma.religion.create({
            data: { type }
        });
    }

    async updateReligion(id: string, type: string) {
        const existingReligion = await this.prisma.religion.findUnique({
            where: { id }
        });
        if (!existingReligion) {
            throw new NotFoundException('Religion not found');
        }
        const religionWithSameType = await this.prisma.religion.findUnique({
            where: { type }
        });
        if (religionWithSameType && religionWithSameType.id !== id) {
            throw new ConflictException('Another religion with this type already exists');
        }
        return this.prisma.religion.update({
            where: { id },
            data: { type }
        });
    }

    async deleteReligion(id: string) {
        const existingReligion = await this.prisma.religion.findUnique({
            where: { id }
        });
        if (!existingReligion) {
            throw new NotFoundException('Religion not found');
        }
        await this.prisma.religion.delete({
            where: { id }
        });
        return { message: 'Religion deleted successfully' };
    }
}
