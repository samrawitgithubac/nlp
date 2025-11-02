import { Module } from '@nestjs/common';
import { CervicalPatientInfoController } from './cervical-patient-info.controller';
import { CervicalPatientInfoService } from './cervical-patient-info.service';

@Module({
  controllers: [CervicalPatientInfoController],
  providers: [CervicalPatientInfoService]
})
export class CervicalPatientInfoModule {}
