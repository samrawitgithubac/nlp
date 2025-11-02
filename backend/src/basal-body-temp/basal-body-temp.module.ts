import { Module } from '@nestjs/common';
import { BasalBodyTempController } from './basal-body-temp.controller';
import { BasalBodyTempService } from './basal-body-temp.service';

@Module({
  controllers: [BasalBodyTempController],
  providers: [BasalBodyTempService]
})
export class BasalBodyTempModule {}
