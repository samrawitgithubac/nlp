import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MedicalCounselingService } from './medical-counseling.service';
import { MedicalCounselingDto } from './dto';
import { UpdateMedicalCounselingDto } from './dto/update-medical-counseling.dto';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { GetUser, Roles } from 'src/auth/decorator';
import { JwtGuard } from 'src/auth/guard';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { Role } from 'src/auth/enum';

@ApiTags('Medical Counseling')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard)
@Roles(Role.professional)
@Controller('medical-counseling')
export class MedicalCounselingController {
  constructor(private service: MedicalCounselingService) {}

  @ApiOperation({
    summary: 'Create a new availability slot for the professional',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Availability slot created successfully',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid professional',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Post('availability')
  async createAvailability(
    @GetUser('id') userId: string,
    @Body() dto: CreateAvailabilityDto,
  ) {
    return await this.service.createAvailability(userId, dto);
  }

  @ApiOperation({ summary: 'Get all availability slots for the professional' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Availability slots retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid professional',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get('availability')
  async getAvailability(@GetUser('id') userId: string) {
    return await this.service.getAvailability(userId);
  }

  @ApiOperation({ summary: 'Update an availability slot' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Availability slot updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Availability slot not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid professional or slot is booked',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Patch('availability/:id')
  async updateAvailability(
    @GetUser('id') userId: string,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAvailabilityDto,
  ) {
    return await this.service.updateAvailability(userId, id, dto);
  }

  @ApiOperation({ summary: 'Delete an availability slot' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Availability slot deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Availability slot not found',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Invalid professional or slot is booked',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Delete('availability/:id')
  async deleteAvailability(
    @GetUser('id') userId: string,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return await this.service.deleteAvailability(userId, id);
  }

  @ApiOperation({ summary: 'Get all medical counseling records for the user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Records fetched successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'No medical counseling found for the user',
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get()
  async getMedicalCounseling(@GetUser('id') userId: string) {
    return await this.service.getMedicalCounseling(userId);
  }

  @ApiOperation({ summary: 'Get a specific medical counseling record by ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record fetched successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Medical counseling not found',
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get(':id')
  async getMedicalCounselingById(
    @GetUser('id') userId: string,
    @Param('id') medCounId: string,
  ) {
    return await this.service.getMedicalCounselingById(userId, medCounId);
  }

  @ApiOperation({ summary: 'Create a new medical counseling record' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Record created successfully',
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Medical counseling already exists for this date',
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
  async createMedicalCounseling(
    @GetUser('id') userId: string,
    @Body() dto: MedicalCounselingDto,
  ) {
    return await this.service.createMedicalCounseling(userId, dto);
  }

  @ApiOperation({ summary: 'Update medical counseling record' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Medical counseling not found',
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Patch(':id')
  async updateMedicalCounseling(
    @GetUser('id') userId: string,
    @Param('id') medCounId: string,
    @Body() dto: UpdateMedicalCounselingDto,
  ) {
    return await this.service.updateMedicalCounseling(userId, medCounId, dto);
  }

  @ApiOperation({ summary: 'Delete medical counseling record' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Record deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Medical counseling not found',
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Delete(':id')
  async deleteMedicalCounseling(
    @GetUser('id') userId: string,
    @Param('id') medCounId: string,
  ) {
    return await this.service.deleteMedicalCounseling(userId, medCounId);
  }
}
