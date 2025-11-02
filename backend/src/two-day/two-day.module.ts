import { Module } from '@nestjs/common';
import { TwoDayService } from './two-day.service';
import { TwoDayController } from './two-day.controller';

@Module({
  providers: [TwoDayService],
  controllers: [TwoDayController]
})
export class TwoDayModule {}
