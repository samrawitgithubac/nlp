import { Module } from '@nestjs/common';
import { ProfessionService } from './profession.service';
import { ProfessionController } from './profession.controller';

@Module({
  providers: [ProfessionService],
  controllers: [ProfessionController]
})
export class ProfessionModule {}
