import { Module } from '@nestjs/common';
import { SymptothermalService } from './symptothermal.service';
import { SymptothermalController } from './symptothermal.controller';

@Module({
  providers: [SymptothermalService],
  controllers: [SymptothermalController]
})
export class SymptothermalModule {}
