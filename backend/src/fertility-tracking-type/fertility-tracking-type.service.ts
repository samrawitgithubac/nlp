import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FertilityTrackingTypeService {
    constructor(private prisma: PrismaService) { }

    async getFertilityTrackingTypes() {
        const fertilityTrackingTypes = await this.prisma.fertilityTrackingType.findMany({});
        if (!fertilityTrackingTypes || fertilityTrackingTypes.length === 0) {
            throw new NotFoundException('No fertility tracking types found');
        }
        return fertilityTrackingTypes;
    }

    async getFertilityTrackingType(userId: string) {
        const fertilityTrackingType = this.prisma.userFertilityTrackingType.findUnique({
            where: { userId },
            include: {
                method: true,
            }
        });

        if (!fertilityTrackingType) {
            throw new NotFoundException('Fertility tracking type not found for the user');
        }
        return fertilityTrackingType;
    }


    async selectFertilityTrackingType(userId: string, name: string) {
        // fetch the types in the database and check if name is already present
        const existingTypea = await this.prisma.fertilityTrackingType.findMany({});
        const existingType = existingTypea.find(type => type.name.trim().toLowerCase() === name.trim().toLowerCase());
        if (!existingType) {
            // if the type does not exist, throw an errot that shows the available types
            const availableTypes = existingTypea.map(type => type.name).join(', ');
            throw new NotFoundException(`Fertility tracking type "${name}" does not exist. Available types are: ${availableTypes}`);
        }
        return this.prisma.userFertilityTrackingType.upsert({
            where: { userId },
            create: {
                user: {
                    connect: {
                        id: userId,
                    }
                },
                method: {
                    connect: {
                        name: name.trim().toLowerCase(),
                    }
                }
            },
            update: {
                method: {
                    connect: {
                        name: name.trim().toLowerCase(),
                    }
                }
            },
            include: {
                method: true,
            }
        });
    }

    async deselectFertilityTrackingType(userId: string) {
        const existingSelection = await this.prisma.userFertilityTrackingType.findUnique({
            where: { userId },
        });
        if (!existingSelection) {
            throw new NotFoundException('Fertility tracking type selection not found for the user');
        }
        return this.prisma.userFertilityTrackingType.delete({
            where: { userId },
        });
    }

    async createFertilityTrackingType( name: string) {
        const existingType = await this.prisma.fertilityTrackingType.findUnique({
            where: { name: name.trim().toLowerCase() },
        });
        if (existingType) {
            throw new ConflictException('Fertility tracking type already exists');
        }
        return this.prisma.fertilityTrackingType.create({
            data: {
                name: name.trim().toLowerCase(),
            },
        });
    }

    async updateFertilityTrackingType(id: string, name: string) {
        const existingType = await this.prisma.fertilityTrackingType.findUnique({
            where: { id },
        });
        if (!existingType) {
            throw new NotFoundException('Fertility tracking type not found');
        }
        return this.prisma.fertilityTrackingType.update({
            where: { id },
            data: {
                name: name.trim().toLowerCase(),
            },
        });
    }

    async deleteFertilityTrackingType(id: string) {
        const existingType = await this.prisma.fertilityTrackingType.findUnique({
            where: { id },
        });
        if (!existingType) {
            throw new NotFoundException('Fertility tracking type not found');
        }
        return this.prisma.fertilityTrackingType.delete({
            where: { id },
        });
    }
}
