import { Module } from '@nestjs/common';
import { InstitutionTypeController } from './institution-type.controller';
import { InstitutionTypeService } from './institution-type.service';

@Module({
  controllers: [InstitutionTypeController],
  providers: [InstitutionTypeService]
})
export class InstitutionTypeModule {}
