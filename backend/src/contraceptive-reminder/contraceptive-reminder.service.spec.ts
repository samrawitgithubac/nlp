import { Test, TestingModule } from '@nestjs/testing';
import { ContraceptiveReminderService } from './contraceptive-reminder.service';
import { PrismaService } from 'src/prisma/prisma.service';

describe('ContraceptiveReminderService', () => {
  let service: ContraceptiveReminderService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ContraceptiveReminderService,
        {
          provide: PrismaService,
          useValue: {
            contraceptiveReminder: {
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

    service = module.get<ContraceptiveReminderService>(
      ContraceptiveReminderService,
    );
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
