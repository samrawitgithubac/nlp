import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Sex } from 'src/auth/enum';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ModeService {
    constructor(private prisma: PrismaService) { }

    async getAllModes(limit: number = 10, cursor?: string) {
        const modes = await this.prisma.mode.findMany({
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });

        // if no modes found, throw not found exception
        if (modes.length === 0 || !modes) {
            throw new NotFoundException('No modes found');
        }
        // determine if there is a next page
        const nextCursor = modes.length > limit ? modes.pop().id : null;
        return {
            data: modes,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async getModeById(id: string) {
        const mode = await this.prisma.mode.findUnique({
            where: { id }
        });
        if (!mode) {
            throw new NotFoundException('Mode not found');
        }
        return mode;
    }

    async getModesByName(name: string, limit: number = 10, cursor?: string) {
        const modes = await this.prisma.mode.findMany({
            where: { name: { contains: name, mode: 'insensitive' } },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });
        if (modes.length === 0 || !modes) {
            throw new NotFoundException('No modes found');
        }

        // determine if there is a next page
        const nextCursor = modes.length > limit ? modes.pop().id : null;
        return {
            data: modes,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async createMode(name: string) {
        const existingMode = await this.prisma.mode.findUnique({
            where: { name }
        });
        if (existingMode) {
            throw new ConflictException('Mode already exists');
        }
        return await this.prisma.mode.create({
            data: { name }
        });
    }

    async updateMode(id: string, name: string) {
        const mode = await this.prisma.mode.findUnique({
            where: { id }
        });
        if (!mode) {
            throw new NotFoundException('Mode not found');
        }

        const existingMode = await this.prisma.mode.findUnique({
            where: { name }
        });
        if (existingMode && existingMode.id !== id) {
            throw new ConflictException('Mode with this name already exists');
        }

        return await this.prisma.mode.update({
            where: { id },
            data: { name }
        });
    }

    async deleteMode(id: string) {
        const mode = await this.prisma.mode.findUnique({
            where: { id }
        });
        if (!mode) {
            throw new NotFoundException('Mode not found');
        }

        const associatedUserModes = await this.prisma.userMode.count({
            where: { modeId: id }
        });
        if (associatedUserModes > 0) {
            throw new ConflictException('Cannot delete mode associated with users');
        }

        await this.prisma.mode.delete({
            where: { id }
        });

        return { message: "mode deleted successfully" }
    }

    async getModesForUser(userId: string) {
        const userModes = await this.prisma.userMode.findMany({
            where: { userId },
            include: { mode: true }
        });
        if (userModes.length === 0) {
            throw new NotFoundException('No modes found for this user');
        }
        return userModes.map(um => um.mode);
    }

    async selectModesForUser(userId: string, modeIds: string[]) {
        const errorModes = [];
        const modes = [];
        for (const modeId of modeIds) {
            const mode = await this.prisma.mode.findUnique({
                where: { id: modeId }
            });
            if (!mode) {
                errorModes.push(modeId);
            }
            else {
                modes.push(mode.name);
            }
        }
        if (errorModes.length > 0) {
            throw new NotFoundException(`Modes not found for IDs: ${errorModes.join(', ')}`);
        }

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: {
                sex: { select: { type: true }}
            },
        })
        const sex = user.sex.type
        if (!user) {
            throw new NotFoundException('User not found');
        }

        const allowedForFemale = ['parent', 'adult', 'adolecent'];
        const allowedForMale = ['parent', 'partner'];

        let allowedModes: string[] = [];
        if (sex === Sex.female) {
            allowedModes = allowedForFemale;
        } else if (sex === Sex.male) {
            allowedModes = allowedForMale;
        } else {
            throw new ConflictException('Unsupported sex type');
        }

        const invalidModes = modes.filter(m => !allowedModes.includes(m.toLowerCase()));
        if (invalidModes.length > 0) {
            throw new ConflictException(`Modes not allowed for this user: ${invalidModes.join(', ')}`);
        }
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // set expiry to 7 days from now
        const selectedModes = [];
        for (const modeId of modeIds) {
            const selectedMode = await this.prisma.userMode.upsert({
                where: {
                    userId_modeId: {
                        userId,
                        modeId
                    }
                },
                update: {},
                create: {
                    expiresAt: expiresAt,
                    user: { connect: { id: userId } },
                    mode: { connect: { id: modeId } }
                },
                select: {
                    mode: true
                }
            });
            selectedModes.push(selectedMode.mode);
        }
        return { message: "Modes selected successfully", data: selectedModes };
    }

    async deselectModesForUser(userId: string, modeIds: string[]) {
        const errorModes = [];
        for (const modeId of modeIds) {
            const userMode = await this.prisma.userMode.findUnique({
                where: { userId_modeId: { userId, modeId } }
            });
            if (!userMode) {
                errorModes.push(modeId);
            }
        }
        if (errorModes.length > 0) {
            throw new NotFoundException(`User Mode not found: ${errorModes.join(', ')}`);
        }

        const deselectedModes = [];
        for (const modeId of modeIds) {
            const deselectedMode = await this.prisma.userMode.delete({
                where: {
                    userId_modeId: {
                        userId,
                        modeId
                    }
                },
                select: {
                    mode: true
                }
            });
            deselectedModes.push(deselectedMode.mode);
        }
        return {
            message: "Modes deselected successfully",
            data: deselectedModes
        };
    }
}
