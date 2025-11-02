import { Module } from '@nestjs/common';
import { DonationsService } from './donations.service';
import { DonationsController } from './donations.controller';
import { PrismaService } from '../prisma/prisma.service';
import { chapaService } from '../chapa-gateway/chapa.service';

@Module({
  controllers: [DonationsController],
  providers: [DonationsService, PrismaService, chapaService],
})
export class DonationsModule {}