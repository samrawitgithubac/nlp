import { Module } from '@nestjs/common';
import { MammogramTestService } from './mammogram-test.service';
import { MammogramTestController } from './mammogram-test.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [MammogramTestController],
  providers: [MammogramTestService],
})
export class MammogramTestModule {}