import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { DonationsService } from './donations.service';
import { CreateDonationDto } from './dto/donations.dto';
import { GetUser } from '../auth/decorator/get-user.decorator';
import { JwtGuard } from '../auth/guard/jwt.guard';
import { VerificationGuard } from '../auth/guard/verification.guard';
import { RoleModeGuard as RolesGuard } from "../auth/guard/roles-modes.guard";
import { Roles } from '../auth/decorator/roles.decorator';
import { Role, InternalRole } from '../auth/enum/auth.enum';

@ApiTags('Donations')
@Controller('donations')
@UseGuards(JwtGuard, VerificationGuard)
@ApiBearerAuth()
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Post()
  @ApiOperation({ summary: 'Make a donation' })
  @ApiResponse({ status: 201, description: 'Donation initialized successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async createDonation(@GetUser('id') userId: string, @Body() dto: CreateDonationDto) {
    return this.donationsService.createDonation(userId, dto);
  }

  @Get('history')
  @ApiOperation({ summary: 'Get user donation history' })
  @ApiResponse({ status: 200, description: 'Donation history retrieved' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserDonationHistory(@GetUser('id') userId: string) {
    return this.donationsService.getUserDonationHistory(userId);
  }

  @Get('all')
  @UseGuards(RolesGuard)
  @Roles(InternalRole.admin)
  @ApiOperation({ summary: 'Get all donations (Admin only)' })
  @ApiResponse({ status: 200, description: 'All donations retrieved' })
  @ApiResponse({ status: 403, description: 'Forbidden: Admin role required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getAllDonations(@GetUser('id') userId: string) {
    return this.donationsService.getAllDonations(userId);
  }
}