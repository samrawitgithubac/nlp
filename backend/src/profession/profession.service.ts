import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProfessionService {
    constructor(private prisma: PrismaService) { }

    async getAllProfessions(limit: number=10, cursor?: string) {
        const professions = await this.prisma.profession.findMany(
            {
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
            }
        );

        if (!professions || professions.length === 0) {
            throw new NotFoundException('No professions found');
        }

        // determine if there is a next page
        const nextCursor = professions.length > limit ? professions.pop().id : null;
        return {
            data: professions,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async getProfessionById(id: string) {
        const profession = await this.prisma.profession.findUnique({
            where: { id }
        });
        if (!profession) {
            throw new NotFoundException('Profession not found');
        }
        return profession;
    }

    async getProfessionByName(name: string, limit: number=10, cursor?: string) {
        const professions = await this.prisma.profession.findMany({
            where: {
                name: { contains: name, mode: 'insensitive' }
            },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });
        if (!professions || professions.length === 0) {
            throw new NotFoundException('No professions found');
        }
        // determine if there is a next page
        const nextCursor = professions.length > limit ? professions.pop().id : null;
        return {
            data: professions,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async createProfession(name: string) {
        const existingProfession = await this.prisma.profession.findUnique({
            where: { name }
        });
        if (existingProfession) {
            throw new ConflictException('Profession already exists');
        }
        return await this.prisma.profession.create({
            data: { name }
        });
    }

    async updateProfession(id: string, name: string) {
        const profession = await this.prisma.profession.findUnique({
            where: { id }
        });
        if (!profession) {
            throw new NotFoundException('Profession not found');
        }
        const existingProfession = await this.prisma.profession.findUnique({
            where: { name }
        });
        if (existingProfession && existingProfession.id !== id) {
            throw new ConflictException('Profession with this name already exists');
        }
        return await this.prisma.profession.update({
            where: { id },
            data: { name }
        });
    }

    async deleteProfession(id: string) {
        const profession = await this.prisma.profession.findUnique({
            where: { id }
        });
        if (!profession) {
            throw new NotFoundException('Profession not found');
        }
        await this.prisma.profession.delete({
            where: { id }
        });
        return { message: 'Profession deleted successfully' };
    }
}
