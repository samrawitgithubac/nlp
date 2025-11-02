import { Module } from '@nestjs/common';
import { StandardDayService } from './standard-day.service';
import { StandardDayController } from './standard-day.controller';

@Module({
  providers: [StandardDayService],
  controllers: [StandardDayController]
})
export class StandardDayModule {}
