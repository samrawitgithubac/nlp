import { Module } from '@nestjs/common';
import { FertilityTrackingMethodService } from './fertility-tracking-method.service';
import { FertilityTrackingMethodController } from './fertility-tracking-method.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [FertilityTrackingMethodService],
  controllers: [FertilityTrackingMethodController],
})
export class FertilityTrackingMethodModule {}
