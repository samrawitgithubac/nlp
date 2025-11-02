import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { generate } from 'rxjs';
import { EmailService } from 'src/email/email.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { generateSecureNumericOtp } from 'src/utils/generateSecureNumericOtp';
import { CreateChildInfoDto, UpdateChildInfoDto } from './dto/parent-mode.dto';

@Injectable()
export class ParentModeService {
    constructor(private prisma: PrismaService, private mail: EmailService) { }

    async sendParentCode(userId: string, email: string) {
        const parentRelationCount = await this.prisma.parentRelation.count({
            where: {
                childId: userId,
            },
        });
        if (parentRelationCount >= 2) {
            throw new ForbiddenException('User already has maximum number of parents (2).');
        }
        const code = generateSecureNumericOtp();
        const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day from now
        await this.prisma.parentCode.upsert({
            where: {
                userId_email: {
                    userId,
                    email
                }
            },
            create: {
                userId,
                code,
                email,
                expiresAt: expires,
            },
            update: {
                code,
                email,
                expiresAt: expires,
            },
        });
        const subject = 'Your Parent Code';
        const body = `Your parent code is: ${code}. It will expire in 24 hours.`;
        const response = await this.mail.sendMail(email, subject, body);
        if (!response.accepted.includes(email)) {
            await this.prisma.parentCode.deleteMany({
                where: { userId },
            });
            throw new BadRequestException('Failed to send parent code email.');
        }
        return { message: 'Parent code sent successfully.' };
    }

    async beParent(userId: string, code: string) {

        const user = await this.prisma.user.findUnique({
            where: { id: userId },
        });

        const parentCode = await this.prisma.parentCode.findFirst({
            where: {
                code,
                email: user.email,
                expiresAt: { gt: new Date() },
            },
        });
        if (!parentCode) {
            throw new BadRequestException('Invalid or expired parent code.');
        }
        const existingRelation = await this.prisma.parentRelation.findUnique({
            where: {
                childId_parentId: {
                    childId: parentCode.userId,
                    parentId: userId,
                },
            },
        });
        if (existingRelation) {
            throw new ForbiddenException('Parent-child relationship already exists.');
        }

        await this.prisma.parentRelation.create({
            data: {
                childId: parentCode.userId,
                parentId: userId,
            },
        });

        await this.prisma.parentCode.deleteMany({
            where: { userId: parentCode.userId },
        });
        return { message: 'Parent relationship established successfully.' };
    }

    async getChildren(userId: string, limit: number = 5, cursor?: string) {
        const children = await this.prisma.parentRelation.findMany({
            where: { parentId: userId },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            include: {
                child: {
                    select: {
                        email: true,
                        firstName: true,
                        lastName: true,
                        AdditionalUserInfo: {
                            select: {dateOfBirth: true,}
                        },
                    }
                }
            }
        });

        if (children.length === 0) {
            throw new NotFoundException('No children found for this parent.');
        }

        // determine if there is a next page
        const nextCursor = children.length > limit ? children.pop().id : null;

        return {
            data: children.map(c => ({
            relationId: c.id,
            ...c.child,
            })),
            meta: {
            nextCursor,
            hasMore: nextCursor !== null,
            limit
            }
        };
    }

    async getChildInfo(parentId: string, relationId: string) {
        const childRelation = await this.prisma.parentRelation.findFirst({
            where: {
                id: relationId,
                parentId: parentId,
            },
            include: {
                child: {
                    select: {
                        email: true,
                        firstName: true,
                        lastName: true,
                        AdditionalUserInfo: {
                            select: {dateOfBirth: true,}
                        },
                    }
                }
            }
        });
        if (!childRelation) {
            throw new NotFoundException('No parent-child relationship found.');
        }
        return { relationId: childRelation.id, ...childRelation.child };
    }

    async getParentInfos(userId: string) {
        const parentRelations = await this.prisma.parentRelation.findMany({
            where: { childId: userId },
            include: {
                parent: {
                    select: {
                        email: true,
                        firstName: true,
                        lastName: true,
                        AdditionalUserInfo: {
                            select: {dateOfBirth: true,}
                        },
                    }
                }
            }
        });

        if (parentRelations.length === 0) {
            throw new NotFoundException('No parent relationships found for this user.');
        }

        return parentRelations.map(relation => ({
            relationId: relation.id,
            ...relation.parent
        }));
    }

    async getParentInfoById(childId: string, relationId: string) {
        const parentRelation = await this.prisma.parentRelation.findFirst({
            where: {
                id: relationId,
                childId: childId,
            },
            include: {
                parent: {
                    select: {
                        email: true,
                        firstName: true,
                        lastName: true,
                        AdditionalUserInfo: {
                            select: {
                                dateOfBirth: true,
                            },
                        }
                    }
                }
            }
        });
        if (!parentRelation) {
            throw new NotFoundException('No parent-child relationship found.');
        }
        return {relationId: parentRelation.id, ...parentRelation.parent};
    }

    async removeParentRelation(userId: string, relationId: string) {
        const parentRelation = await this.prisma.parentRelation.findFirst({
            where: {
                id: relationId,
                childId: userId,
            },
        });
        if (!parentRelation) {
            throw new NotFoundException('No parent relationship found for this user.');
        }
        await this.prisma.parentRelation.delete({
            where: {
                id: parentRelation.id,
            },
        });
        return { message: 'Parent relationship removed successfully.' };
    }

    async removeChildRelation(parentId: string, relationId: string) {
        const parentRelation = await this.prisma.parentRelation.findFirst({
            where: {
                id: relationId,
                parentId,
            },
        });
        if (!parentRelation) {
            throw new NotFoundException('No parent-child relationship found.');
        }
        await this.prisma.parentRelation.delete({
            where: {
                id: parentRelation.id,
            },
        });
        return { message: 'Parent-child relationship removed successfully.' };
    }

    async getUserChildrenInfos(parentId: string, limit: number = 5, cursor?: string) {
        const children = await this.prisma.children.findMany({
            where: { parentId },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });
        if (children.length === 0) {
            throw new NotFoundException('No children found for this parent.');
        }

        // determine if there is a next page
        const nextCursor = children.length > limit ? children.pop().id : null;
        return {
            data: children,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit
            }
        };
    }

    async getChildInfoById(parentId: string, childId: string) {
        const child = await this.prisma.children.findUnique({
            where: {
                id: childId,
            },
        });

        if (!child || child.parentId !== parentId) {
            throw new NotFoundException('No child found for this parent with the given ID.');
        }
        return child;
    }

    async createChildInfo(parentId: string, dto: CreateChildInfoDto) {
        const child = await this.prisma.children.create({
            data: {
                parentId: parentId,
                dateOfBirth: dto.dateOfBirth,
                firstName: dto.firstName,
                lastName: dto.lastName,
            },
        });

        return child;
    }

    async updateChildInfo(parentId: string, childId: string, dto: UpdateChildInfoDto) {
        const child = await this.prisma.children.findFirst({
            where: {
                id: childId,
                parentId: parentId,
            },
        });
        if (!child) {
            throw new NotFoundException('No child found for this parent with the given ID.');
        }
        const updatedChild = await this.prisma.children.update({
            where: { id: childId },
            data: {
                firstName: dto.firstName,
                lastName: dto.lastName,
                dateOfBirth: dto.dateOfBirth,
            },
        });
        return updatedChild;
    }

    async deleteChildInfo(parentId: string, childId: string) {
        const child = await this.prisma.children.findFirst({
            where: {
                id: childId,
                parentId: parentId,
            },
        });
        if (!child) {
            throw new NotFoundException('No child found for this parent with the given ID.');
        }
        await this.prisma.children.delete({
            where: { id: childId },
        });
        return { message: 'Child info deleted successfully.' };
    }
}