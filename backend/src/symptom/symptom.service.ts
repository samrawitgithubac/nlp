// import {
//   ForbiddenException,
//   Injectable,
//   NotFoundException,
// } from '@nestjs/common';
// import { PrismaService } from '../prisma/prisma.service';
// import {
//   CreateSymptomEntryRequestDTO,
//   UpdateSymptomEntryRequestDTO,
// } from './dto';

// @Injectable()
// export class SymptomService {
//   constructor(private prisma: PrismaService) {}

//   async getAllCategories() {
//     const categories = await this.prisma.symptomCategory.findMany({
//       include: { symptoms: true },
//     });
//     if (!categories.length)
//       throw new NotFoundException('No symptom categories found.');
//     return categories;
//   }

//   async getSymptomTypesByCategory(categoryId: number) {
//     const category = await this.prisma.symptomCategory.findUnique({
//       where: { id: categoryId },
//       include: { symptoms: true },
//     });
//     if (!category) throw new NotFoundException('Symptom category not found.');
//     return category.symptoms;
//   }

//   async getUserEntries(userId: number) {
//     const entries = await this.prisma.symptomEntry.findMany({
//       where: { userId },
//       include: { symptomType: { include: { category: true } } },
//     });
//     if (!entries.length)
//       throw new NotFoundException('No symptom entries found for user.');
//     return entries;
//   }

//   async getEntryById(userId: number, entryId: number) {
//     const entry = await this.prisma.symptomEntry.findFirst({
//       where: { id: entryId, userId },
//       include: { symptomType: { include: { category: true } } },
//     });
//     if (!entry) throw new NotFoundException('Symptom entry not found.');
//     return entry;
//   }

//   async createEntry(userId: number, dto: CreateSymptomEntryRequestDTO) {
//     const symptomType = await this.prisma.symptomType.findUnique({
//       where: { id: dto.symptomTypeId },
//     });
//     if (!symptomType) throw new NotFoundException('Symptom type not found.');
//     if (dto.intensity < 1 || dto.intensity > 10)
//       throw new ForbiddenException('Intensity must be between 1 and 10.');
//     const existing = await this.prisma.symptomEntry.findFirst({
//       where: {
//         userId,
//         symptomTypeId: dto.symptomTypeId,
//         date: new Date(dto.date),
//       },
//     });
//     if (existing)
//       throw new ForbiddenException(
//         'Symptom entry already exists for this date and type.',
//       );
//     return await this.prisma.symptomEntry.create({
//       data: {
//         userId,
//         symptomTypeId: dto.symptomTypeId,
//         intensity: dto.intensity,
//         date: new Date(dto.date),
//         notes: dto.notes,
//       },
//     });
//   }

//   async updateEntry(
//     userId: number,
//     entryId: number,
//     dto: UpdateSymptomEntryRequestDTO,
//   ) {
//     const entry = await this.prisma.symptomEntry.findFirst({
//       where: { id: entryId, userId },
//     });
//     if (!entry) throw new NotFoundException('Symptom entry not found.');
//     if (dto.symptomTypeId) {
//       const symptomType = await this.prisma.symptomType.findUnique({
//         where: { id: dto.symptomTypeId },
//       });
//       if (!symptomType) throw new NotFoundException('Symptom type not found.');
//     }
//     if (dto.intensity && (dto.intensity < 1 || dto.intensity > 10)) {
//       throw new ForbiddenException('Intensity must be between 1 and 10.');
//     }
//     return await this.prisma.symptomEntry.update({
//       where: { id: entryId },
//       data: {
//         symptomTypeId: dto.symptomTypeId,
//         intensity: dto.intensity,
//         date: dto.date ? new Date(dto.date) : undefined,
//         notes: dto.notes,
//       },
//     });
//   }

//   async deleteEntry(userId: number, entryId: number) {
//     const entry = await this.prisma.symptomEntry.findFirst({
//       where: { id: entryId, userId },
//     });
//     if (!entry) throw new NotFoundException('Symptom entry not found.');
//     return await this.prisma.symptomEntry.delete({
//       where: { id: entryId },
//     });
//   }
// }
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateSymptomEntryRequestDTO,
  UpdateSymptomEntryRequestDTO,
} from './dto';

@Injectable()
export class SymptomService {
  private readonly logger = new Logger(SymptomService.name);

  constructor(private prisma: PrismaService) {
    this.logger.log('PrismaService injected:', !!this.prisma);
  }

  async getAllCategories() {
    this.logger.debug('Fetching all symptom categories');
    const categories = await this.prisma.symptomCategory.findMany({
      include: { symptoms: true },
    });
    if (!categories.length)
      throw new NotFoundException('No symptom categories found.');
    return categories;
  }

  async getSymptomTypesByCategory(categoryId: number) {
    this.logger.debug(`Fetching symptom types for categoryId: ${categoryId}`);
    const category = await this.prisma.symptomCategory.findUnique({
      where: { id: categoryId },
      include: { symptoms: true },
    });
    if (!category) throw new NotFoundException('Symptom category not found.');
    return category.symptoms;
  }

  async getUserEntries(userId: string) {
    this.logger.debug(`Fetching symptom entries for userId: ${userId}`);
    const entries = await this.prisma.symptomEntry.findMany({
      where: { userId },
      include: { symptomType: { include: { category: true } } },
    });
    if (!entries.length)
      throw new NotFoundException('No symptom entries found for user.');
    return entries;
  }

  async getEntryById(userId: string, entryId: number) {
    this.logger.debug(
      `Fetching symptom entry id: ${entryId} for userId: ${userId}`,
    );
    const entry = await this.prisma.symptomEntry.findFirst({
      where: { id: entryId, userId },
      include: { symptomType: { include: { category: true } } },
    });
    if (!entry) throw new NotFoundException('Symptom entry not found.');
    return entry;
  }

  async createEntry(userId: string, dto: CreateSymptomEntryRequestDTO) {
    this.logger.debug(
      `Creating symptom entry for userId: ${userId}, dto: ${JSON.stringify(dto)}`,
    );

    // Validate symptomTypeId
    const symptomType = await this.prisma.symptomType.findUnique({
      where: { id: dto.symptomTypeId },
      include: { category: true },
    });
    if (!symptomType) throw new NotFoundException('Symptom type not found.');

    // Validate categoryId if provided
    if (dto.categoryId && symptomType.categoryId !== dto.categoryId) {
      throw new ForbiddenException(
        'Symptom type does not belong to the specified category.',
      );
    }

    // Validate intensity
    if (dto.intensity < 1 || dto.intensity > 10) {
      throw new ForbiddenException('Intensity must be between 1 and 10.');
    }

    // Check for existing entry
    const existing = await this.prisma.symptomEntry.findFirst({
      where: {
        userId,
        symptomTypeId: dto.symptomTypeId,
        date: new Date(dto.date),
      },
    });
    if (existing) {
      throw new ForbiddenException(
        'Symptom entry already exists for this date and type.',
      );
    }

    // Create the symptom entry with nested relationships
    return await this.prisma.symptomEntry.create({
      data: {
        userId,
        symptomTypeId: dto.symptomTypeId,
        intensity: dto.intensity,
        date: new Date(dto.date),
        notes: dto.notes,
      },
      include: {
        symptomType: {
          include: { category: true },
        },
      },
    });
  }

  async updateEntry(
    userId: string,
    entryId: number,
    dto: UpdateSymptomEntryRequestDTO,
  ) {
    this.logger.debug(
      `Updating symptom entry id: ${entryId} for userId: ${userId}`,
    );

    // Verify the entry exists and belongs to the user
    const entry = await this.prisma.symptomEntry.findFirst({
      where: { id: entryId, userId },
    });
    if (!entry) throw new NotFoundException('Symptom entry not found.');

    // Validate symptomTypeId if provided
    if (dto.symptomTypeId) {
      const symptomType = await this.prisma.symptomType.findUnique({
        where: { id: dto.symptomTypeId },
        include: { category: true },
      });
      if (!symptomType) throw new NotFoundException('Symptom type not found.');

      // Validate categoryId if provided
      if (dto.categoryId && symptomType.categoryId !== dto.categoryId) {
        throw new ForbiddenException(
          'Symptom type does not belong to the specified category.',
        );
      }
    }

    // Validate intensity if provided
    if (dto.intensity && (dto.intensity < 1 || dto.intensity > 10)) {
      throw new ForbiddenException('Intensity must be between 1 and 10.');
    }

    // Update the symptom entry
    return await this.prisma.symptomEntry.update({
      where: { id: entryId },
      data: {
        symptomTypeId: dto.symptomTypeId,
        intensity: dto.intensity,
        date: dto.date ? new Date(dto.date) : undefined,
        notes: dto.notes,
      },
      include: {
        symptomType: {
          include: { category: true },
        },
      },
    });
  }

  async deleteEntry(userId: string, entryId: number) {
    this.logger.debug(
      `Deleting symptom entry id: ${entryId} for userId: ${userId}`,
    );
    const entry = await this.prisma.symptomEntry.findFirst({
      where: { id: entryId, userId },
    });
    if (!entry) throw new NotFoundException('Symptom entry not found.');
    return await this.prisma.symptomEntry.delete({
      where: { id: entryId },
    });
  }
}
