import { Test, TestingModule } from '@nestjs/testing';
import { ContraceptiveReminderController } from './contraceptive-reminder.controller';
import { ContraceptiveReminderService } from './contraceptive-reminder.service';
import { PrismaService } from 'src/prisma/prisma.service';

describe('ContraceptiveReminderController', () => {
  let controller: ContraceptiveReminderController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ContraceptiveReminderController],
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

    controller = module.get<ContraceptiveReminderController>(
      ContraceptiveReminderController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
