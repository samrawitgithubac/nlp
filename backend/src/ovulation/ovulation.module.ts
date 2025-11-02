import { Module } from '@nestjs/common';
import { OvulationController } from './ovulation.controller';
import { OvulationService } from './ovulation.service';

@Module({
  controllers: [OvulationController],
  providers: [OvulationService]
})
export class OvulationModule {}
