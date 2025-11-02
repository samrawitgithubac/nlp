import { Test, TestingModule } from '@nestjs/testing';
import { SymptomService } from './symptom.service';
import { PrismaService } from '../prisma/prisma.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

describe('SymptomService', () => {
  let service: SymptomService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SymptomService,
        {
          provide: PrismaService,
          useValue: {
            symptomCategory: {
              findMany: jest.fn(),
              findUnique: jest.fn(),
            },
            symptomType: {
              findUnique: jest.fn(),
            },
            symptomEntry: {
              findMany: jest.fn(),
              findFirst: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<SymptomService>(SymptomService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createEntry', () => {
    it('should create a symptom entry', async () => {
      const dto = {
        symptomTypeId: 1,
        intensity: 5,
        date: '2025-07-09',
        notes: 'Test note',
      };
      const mockEntry = {
        id: 1,
        userId: 1,
        ...dto,
        date: new Date(dto.date),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      jest
        .spyOn(prisma.symptomType, 'findUnique')
        .mockResolvedValue({ id: 1 } as any);
      jest.spyOn(prisma.symptomEntry, 'findFirst').mockResolvedValue(null);
      jest.spyOn(prisma.symptomEntry, 'create').mockResolvedValue(mockEntry);

      const result = await service.createEntry(1, dto);
      expect(result).toEqual(mockEntry);
      expect(prisma.symptomEntry.create).toHaveBeenCalledWith({
        data: {
          userId: 1,
          symptomTypeId: dto.symptomTypeId,
          intensity: dto.intensity,
          date: new Date(dto.date),
          notes: dto.notes,
        },
      });
    });

    it('should throw ForbiddenException if intensity is invalid', async () => {
      const dto = { symptomTypeId: 1, intensity: 11, date: '2025-07-09' };
      jest
        .spyOn(prisma.symptomType, 'findUnique')
        .mockResolvedValue({ id: 1 } as any);
      await expect(service.createEntry(1, dto)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException if entry exists for date and type', async () => {
      const dto = { symptomTypeId: 1, intensity: 5, date: '2025-07-09' };
      jest
        .spyOn(prisma.symptomType, 'findUnique')
        .mockResolvedValue({ id: 1 } as any);
      jest
        .spyOn(prisma.symptomEntry, 'findFirst')
        .mockResolvedValue({ id: 1 } as any);
      await expect(service.createEntry(1, dto)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('getAllCategories', () => {
    it('should return all categories', async () => {
      const mockCategories = [{ id: 1, name: 'Physical', symptoms: [] }];
      jest
        .spyOn(prisma.symptomCategory, 'findMany')
        .mockResolvedValue(mockCategories);
      const result = await service.getAllCategories();
      expect(result).toEqual(mockCategories);
    });

    it('should throw NotFoundException if no categories', async () => {
      jest.spyOn(prisma.symptomCategory, 'findMany').mockResolvedValue([]);
      await expect(service.getAllCategories()).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
