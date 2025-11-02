import { Module } from '@nestjs/common';
import { ContraceptiveReminderService } from './contraceptive-reminder.service';
import { ContraceptiveReminderController } from './contraceptive-reminder.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ContraceptiveReminderService],
  controllers: [ContraceptiveReminderController],
})
export class ContraceptiveReminderModule {}
