import { Module } from '@nestjs/common';
import { FirstPeriodDateController } from './first-period-date.controller';
import { FirstPeriodDateService } from './first-period-date.service';

@Module({
  controllers: [FirstPeriodDateController],
  providers: [FirstPeriodDateService]
})
export class FirstPeriodDateModule {}
