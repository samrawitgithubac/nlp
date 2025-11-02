import { Module } from '@nestjs/common';
import { FertilityTrackingTypeController } from './fertility-tracking-type.controller';
import { FertilityTrackingTypeService } from './fertility-tracking-type.service';

@Module({
  controllers: [FertilityTrackingTypeController],
  providers: [FertilityTrackingTypeService]
})
export class FertilityTrackingTypeModule {}
