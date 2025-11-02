import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { LifestyleTrackingService } from './lifestyle-tracking.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import {
  CreateLifestyleTrackingRequestDTO,
  UpdateLifestyleTrackingRequestDTO,
} from './dto';
import { Mode, Role } from 'src/auth/enum';

@ApiTags('Lifestyle Tracking')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Modes(Mode.ADOLESCENCE, Mode.ADULT)
@Controller('lifestyle-tracking')
export class LifestyleTrackingController {
  constructor(
    private readonly lifestyleTrackingService: LifestyleTrackingService,
  ) {}

  @ApiOperation({ summary: 'Retrieve lifestyle tracking records for a user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Records fetched successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get()
  getLifestyleTrackings(@GetUser('id') userId: string) {
    return this.lifestyleTrackingService.getLifestyleTrackings(userId);
  }

  @ApiOperation({ summary: 'Retrieve a specific lifestyle tracking record' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record fetched successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get(':lifestyleId')
  getLifestyleTrackingById(
    @GetUser('id') userId: string,
    @Param('lifestyleId') lifestyleId: string,
  ) {
    return this.lifestyleTrackingService.getLifestyleTrackingById(
      userId,
      lifestyleId,
    );
  }

  @ApiOperation({ summary: 'Create a new lifestyle tracking record' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Record created successfully',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Record already exists for this date',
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
  createLifestyleTracking(
    @GetUser('id') userId: string,
    @Body() dto: CreateLifestyleTrackingRequestDTO,
  ) {
    return this.lifestyleTrackingService.createLifestyleTracking(userId, dto);
  }

  @ApiOperation({ summary: 'Update a lifestyle tracking record' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record updated successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Record already exists for this date',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Patch(':lifestyleId')
  updateLifestyleTracking(
    @GetUser('id') userId: string,
    @Param('lifestyleId') lifestyleId: string,
    @Body() dto: UpdateLifestyleTrackingRequestDTO,
  ) {
    return this.lifestyleTrackingService.updateLifestyleTracking(
      userId,
      lifestyleId,
      dto,
    );
  }

  @ApiOperation({ summary: 'Delete a lifestyle tracking record' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record deleted successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Delete(':lifestyleId')
  deleteLifestyleTracking(
    @GetUser('id') userId: string,
    @Param('lifestyleId', ParseIntPipe) lifestyleId: string,
  ) {
    return this.lifestyleTrackingService.deleteLifestyleTracking(
      userId,
      lifestyleId,
    );
  }
}
