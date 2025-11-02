import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ParentSymptomTrackingService {
    constructor(private prisma: PrismaService) { }

    async getChildSymptomData(parentId: string, relationId: string, limit: number = 5, cursor?: number) {
        const symptomData = await this.prisma.symptomEntry.findMany({
            where: {
                user: {
                    parentRelations: {
                        some: {
                            parentId: parentId,
                            id: relationId,
                        }
                    }
                }
            },
            orderBy: {
                date: 'desc'
            },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
        });

        if (!symptomData || symptomData.length === 0) {
            throw new NotFoundException('No symptom data found for the specified child.');
        }
        // determine if there is a next cursor
        const nextCursor = symptomData.length > limit ? symptomData.pop().id : null;
        return {
            data: symptomData,
            meta: {
                nextCursor,
                hasMore: nextCursor !== null,
                limit,
            },
        };
    }

    async getChildSymptomById(parentId: string, relationId: string, symptomId: number) {
        const symptomData = await this.prisma.symptomEntry.findFirst({
            where: {
                id: symptomId,
                user: {
                    parentRelations: {
                        some: {
                            parentId: parentId,
                            id: relationId,
                        }
                    }
                }
            }
        });
        if (!symptomData) {
            throw new NotFoundException('No symptom data found for the specified child and symptom ID.');
        }
        return symptomData;
    }

    async getChildSymptomByDate(parentId: string, relationId: string, date: Date) {
        const symptomData = await this.prisma.symptomEntry.findMany({
            where: {
                date: date,
                user: {
                    parentRelations: {
                        some: {
                            parentId: parentId,
                            id: relationId,
                        }
                    }
                }
            }
        });

        if (!symptomData || symptomData.length === 0) {
            throw new NotFoundException('No symptom data found for the specified child and date.');
        }
        return symptomData;
    }

}