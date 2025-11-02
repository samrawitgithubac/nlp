import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { HealthReportService } from './health-report.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { GenerateHealthReportRequestDTO } from './dto';
import { Mode, Role } from 'src/auth/enum';

@ApiTags('Health Report')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Modes(Mode.ADOLESCENCE, Mode.ADULT)
@Controller('health-report')
export class HealthReportController {
  constructor(private readonly healthReportService: HealthReportService) {}

  /*
  @ApiOperation({ summary: 'Generate a new health report for a user' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Report generated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Insufficient data to generate report',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Post()
  generateHealthReport(
    @GetUser('id') userId: string,
    @Body() dto: GenerateHealthReportRequestDTO,
  ) {
    return this.healthReportService.generateHealthReport(userId, dto);
  }
  */

  @ApiOperation({ summary: 'Retrieve all health reports for a user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Reports fetched successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No reports found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get()
  getHealthReports(@GetUser('id') userId: string) {
    return this.healthReportService.getHealthReports(userId);
  }

  @ApiOperation({
    summary: 'Retrieve health report for a specific tracking type',
  })
  @ApiParam({
    name: 'type',
    description:
      'Type of tracking data (e.g., lifestyle, firstPeriod, standardDay, calendarRhythm, twoDay, ovulation, basalBodyTemp, symptothermal)',
    example: 'lifestyle',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Specific tracking report fetched successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No data found for the specified tracking type',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Post(':type')
  getSpecificTrackingReport(
    @GetUser('id') userId: string,
    @Param('type') type: string,
    @Body() dto: GenerateHealthReportRequestDTO,
  ) {
    return this.healthReportService.getSpecificTrackingReport(
      userId,
      type,
      dto,
    );
  }
}
