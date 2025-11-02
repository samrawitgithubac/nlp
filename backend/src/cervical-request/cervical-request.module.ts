import { Module } from '@nestjs/common';
import { CervicalRequestController } from './cervical-request.controller';
import { CervicalRequestService } from './cervical-request.service';

@Module({
  controllers: [CervicalRequestController],
  providers: [CervicalRequestService]
})
export class CervicalRequestModule {}
