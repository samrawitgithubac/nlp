import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class PartnerSymptomTrackingService {
    constructor(private prisma: PrismaService) { }

    async getPartnerSymptom(partnerId: string, limit: number = 5, cursor?: number) {
        const symptomData = await this.prisma.symptomEntry.findMany({
            where: {
                user: {
                    malePartner: {
                        partnerId: partnerId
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
            throw new NotFoundException('No symptom data found for the specified partner.');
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

    async getPartnerSymptomById(partnerId: string, symptomId: number) {
        const symptomData = await this.prisma.symptomEntry.findFirst({
            where: {
                id: symptomId,
                user: {
                    malePartner: {
                        partnerId: partnerId
                    }
                }
            }
        });
        if (!symptomData) {
            throw new NotFoundException('No symptom data found for the specified partner and symptom ID.');
        }
        return symptomData;
    }

    async getPartnerSymptomDate(partnerId: string, date: Date) {
        const symptomData = await this.prisma.symptomEntry.findMany({
            where: {
                date: date,
                user: {
                    malePartner: {
                        partnerId: partnerId
                    }
                }
            }
        });
        if (!symptomData || symptomData.length === 0) {
            throw new NotFoundException('No symptom data found for the specified partner and date.');
        }
        return symptomData;
    }
}
