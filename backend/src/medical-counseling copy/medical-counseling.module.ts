import { Module } from '@nestjs/common';
import { MedicalCounselingService } from './medical-counseling.service';
import { MedicalCounselingController } from './medical-counseling.controller';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
  providers: [MedicalCounselingService, PrismaService],
  controllers: [MedicalCounselingController],
})
export class MedicalCounselingModule {}