import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateAgeGroupDto, UpdateAgeGroupDto } from './dto';

@Injectable()
export class AgeGroupService {

    constructor(private prisma: PrismaService) { }

    async getAllAgeGroups(limit: number = 10, cursor?: string) {
        const ageGroups = await this.prisma.ageGroup.findMany(
            {
                take: limit + 1,
                cursor: cursor ? { id: cursor } : undefined,
            }
        );

        // if no age groups found, throw not found exception
        if (ageGroups.length === 0 || !ageGroups) {
            throw new NotFoundException('No age groups found');
        }

        // determine if there is a next page
        const nextCursor = ageGroups.length > limit ? ageGroups.pop().id : null;
        
        return {
            data: ageGroups,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async getAgeGroupById(id: string) {
        const ageGroup = await this.prisma.ageGroup.findUnique({
            where: { id }
        });

        if (!ageGroup) {
            throw new NotFoundException('Age group not found');
        }
        return ageGroup;
    }

    async getAgeGroupsByName(name: string, limit: number = 10, cursor?: string) {
        const ageGroups = await this.prisma.ageGroup.findMany({
            where: { name: { contains: name, mode: 'insensitive' } },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });

        if (ageGroups.length === 0 || !ageGroups) {
            throw new NotFoundException('No age groups found');
        }

        // determine if there is a next page
        const nextCursor = ageGroups.length > limit ? ageGroups.pop().id : null;

        return {
            data: ageGroups,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async createAgeGroup(dto: CreateAgeGroupDto) {
        // check if age group with same name exists
        const existingAgeGroup = await this.prisma.ageGroup.findUnique({
            where: { name: dto.name }
        });
        if (existingAgeGroup) {
            throw new ConflictException('Age group with this name already exists');
        }

        if (dto.minAge !== undefined && (dto.maxAge === undefined || dto.maxAge === null)) {
            const conflictingAgeGroup = await this.prisma.ageGroup.findFirst({
                where: {
                    minAge: { gt: dto.minAge },
                }
            });
            if (conflictingAgeGroup) {
                throw new BadRequestException('Max age is required because there is another age group in the database that has a larger min age');
            }
        }
        else if (dto.maxAge !== undefined && (dto.minAge === undefined || dto.minAge === null)) {
            const conflictingAgeGroup = await this.prisma.ageGroup.findFirst({
                where: {
                    maxAge: { lt: dto.maxAge },
                }
            });
            if (conflictingAgeGroup) {
                throw new BadRequestException('Min age is required because there is another age group in the database that has a smaller max age');
            }
        }

        const newAgeGroup = await this.prisma.ageGroup.create({
            data: { ...dto }
        });
        return newAgeGroup;
    }

    async updateAgeGroup(id: string, dto: UpdateAgeGroupDto) {
        // check if age group exists
        const existingAgeGroup = await this.prisma.ageGroup.findUnique({
            where: { id }
        });
        if (!existingAgeGroup) {
            throw new NotFoundException('Age group not found');
        }
        // if name is being updated, check if another age group with the same name exists
        if (dto.name && dto.name !== existingAgeGroup.name) {
            const ageGroupWithSameName = await this.prisma.ageGroup.findUnique({
                where: { name: dto.name }
            });
            if (ageGroupWithSameName) {
                throw new ConflictException('Another age group with this name already exists');
            }
        }

        const updatedAgeGroup = await this.prisma.ageGroup.update({
            where: { id },
            data: { ...dto }
        });
        return updatedAgeGroup;
    }

    async deleteAgeGroup(id: string) {
        // check if age group exists
        const existingAgeGroup = await this.prisma.ageGroup.findUnique({
            where: { id }
        });
        if (!existingAgeGroup) {
            throw new NotFoundException('Age group not found');
        }
        await this.prisma.ageGroup.delete({
            where: { id }
        });
        return { message: 'Age group deleted successfully' };
    }
}
