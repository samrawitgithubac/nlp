import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Patch,
  Query,
  UseGuards,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { PregnancyService } from './pregnancy.service';
import { CreatePregnancyDto, PregnancyDurationDto, UpdatePregnancyDto } from './dto/pregnancy.dto';
import { CreatePregnancySymptomDto, UpdatePregnancySymptomDto } from './dto/create-pregnancy-symptom.dto';
import { CreatePregnacySymsDto, UpdatePregnacySymsDto, CreateLogPregnancySymptomDto, UpdateLogPregnancySymptomDto } from './dto/log-pregnancy-symptom.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { GetUser, Roles } from 'src/auth/decorator';
import { isDateString } from 'class-validator';
import { toDate } from 'date-fns';
import { InternalRole, Role } from 'src/auth/enum';

@ApiTags('Pregnancy')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Controller('pregnancy')
export class PregnancyController {
  constructor(private readonly pregnancyService: PregnancyService) {}

  @ApiOperation({ summary: 'Get pregnancy trimesters' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the list of pregnancy trimesters',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trimesters not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @Get('trimesters')
  async getPregnancyTrimesters() {
    return await this.pregnancyService.getPregnancyTrimesters();
  }

  @ApiOperation({ summary: 'Get pregnancy symptoms' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the list of pregnancy symptoms',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Symptoms not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @Get('symptoms')
  async getPregnacySymptoms() {
    return await this.pregnancyService.getPregnancySymptoms();
  }

  @ApiOperation({ summary: 'Get pregnancy symptoms by trimester' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the list of pregnancy symptoms for the specified trimester',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Symptoms not found for the specified trimester',
  })  
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'trimesterId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the trimester to get symptoms for' })
  @Get('symptoms/:trimesterId')
  async getSymptomsByTrimester(@Param('trimesterId') trimesterId: string) {
    return await this.pregnancyService.getSymptomsByTrimester(trimesterId);
  }

  @ApiOperation({ summary: 'Create pregnancy new Symptom (for admin and medicalteam roles)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Pregnancy symptom created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trimester not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Post('symptoms')
  async createPregnancySymptom( @Body() dto: CreatePregnancySymptomDto) {
    return await this.pregnancyService.createPregnancySymptom(dto);
  }

  @ApiOperation({ summary: 'Update pregnancy symptom (for admin and medical team roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pregnancy symptom updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Symptom not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Trimester not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'symptomId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom to update' })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Patch('symptoms/:symptomId')
  async updatePregnancySymptom(
    @Param('symptomId') symptomId: string,
    @Body() dto: UpdatePregnancySymptomDto,
  ) {
    return await this.pregnancyService.updatePregnancySymptom(symptomId, dto);
  }

  @ApiOperation({ summary: 'Delete pregnancy symptom ( for admin and medical team roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pregnancy symptom deleted successfully',
  })  
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Symptom not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'symptomId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom to delete' })
  @Roles(InternalRole.admin, InternalRole.medicalTeam)
  @Delete('symptoms/:symptomId')
  async deletePregnancySymptom(@Param('symptomId') symptomId: string) {
    return await this.pregnancyService.deletePregnancySymptom(symptomId);
  }
  
  @ApiOperation({ summary: 'Get pregnancy data by user ID (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the pregnancy data for the user',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy data not found for the user',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @Roles(Role.user, Role.professional)
  @Get()
  async getByUserId(@GetUser('id') userId: string) {
    return await this.pregnancyService.getPregnancyByUserId(userId);
  }

  @ApiOperation({ summary: 'Get pregnancy by ID (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the pregnancy data for the specified ID',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy not found for the specified ID',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'pregnancyId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy to fetch' })
  @Roles(Role.user, Role.professional)
  @Get(':pregnancyId')
  async getPregnancyById(@GetUser('id') userId: string, @Param('pregnancyId') pregnancyId: string) {
    return await this.pregnancyService.getPregnancyById(userId, pregnancyId); 
  }

  @ApiOperation({ summary: 'Create pregnancy for user (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Pregnancy created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @Roles(Role.user, Role.professional)
  @Post()
  async createPregnancy(@GetUser('id') userId: string, @Body() dto: CreatePregnancyDto) {
    return await this.pregnancyService.createPregnancy(userId, dto);
  }

  @ApiOperation({ summary: 'Create pregnancy based on duration (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Pregnancy created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @Roles(Role.user, Role.professional)
  @Post('pregnacy-duration')
  async createPregnancyBasedOnDuration(@GetUser('id') userId: string, @Body() dto: PregnancyDurationDto) {
    return await this.pregnancyService.createPregnacyBasedOnDuration(userId, dto)
  }

  @ApiOperation({ summary: 'Update pregnancy (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pregnancy updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'pregnancyId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy to update' })
  @Roles(Role.user, Role.professional)
  @Patch(':pregnancyId')
  async updatePregnancy(
    @GetUser('id') userId: string,
    @Param('pregnancyId') pregnancyId: string,
    @Body() dto: UpdatePregnancyDto,
  ) {
    return await this.pregnancyService.updatePregnancy(userId, pregnancyId, dto);
  }

  @ApiOperation({ summary: 'Delete pregnancy (for user and professional roles) ' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pregnancy deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'pregnancyId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy to delete' })
  @Roles(Role.user, Role.professional)
  @Delete(':pregnancyId')
  delete(@GetUser('id') userId: string, @Param('pregnancyId') pregnancyId: string) {
    return this.pregnancyService.deletePregnancy(userId, pregnancyId);
  }

  @ApiOperation({ summary: 'Calculate gestational age in weeks by pregnancy ID (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the gestational age in weeks for the specified pregnancy ID',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy not found for the specified ID',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'pregnancyId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy to calculate gestational age for' })
  @Roles(Role.user, Role.professional)
  @Get('calculateGestationalAgeWeeks/:pregnancyId')
  async calculateGestationalAgeWeeks(
    @GetUser('id') userId: string,
    @Param('pregnancyId') pregnancyId: string,
  ) {
    return await this.pregnancyService.calculateGestationalAgeWeeks(userId, pregnancyId);
  }

  @ApiOperation({ summary: 'Get pregnancy symptom logs by pregnancy ID (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the list of pregnancy symptom logs for the specified pregnancy ID',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy symptom logs not found for the specified pregnancy ID',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'pregnancyId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy to get symptom logs for' })
  @Roles(Role.user, Role.professional)
  @Get('pregnancy/symptom-log/:pregnancyId')
  async getPregnancySymptomLogsByPregnancyId(@GetUser('id') userId: string, @Param('pregnancyId') pregnancyId: string) {
    return await this.pregnancyService.getPregnancySymptomLogsByPregnancyId(userId, pregnancyId);
  }

  @ApiOperation({ summary: 'Get pregnancy symptom logs by log ID (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the pregnancy symptom log for the specified log ID',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy symptom log not found for the specified log ID',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'logId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom log to fetch' })
  @Roles(Role.user, Role.professional)
  @Get('symptom-log/:logId')
  async getPregnancySymptomLogById(@GetUser('id') userId: string, @Param('logId') logId: string) {
    return await this.pregnancyService.getPregnancySymptomLogById(userId, logId);
  }

  @ApiOperation({ summary: 'Get pregnancy symptom logs by date (for user and professional roles )' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the list of pregnancy symptom logs for the specified date',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy symptom logs not found for the specified date',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'date', type: String, example: '2024-01-01', description: 'Date for which to get pregnancy symptom logs' })
  @Roles(Role.user, Role.professional)
  @Get('symptom-log/date/:date')
  async getPregnancySymptomLogsByDate(
    @GetUser('id') userId: string,
    @Param('date') date: string,
  ) {
    // Validate the date format
    if (!isDateString(date)) {
      throw new BadRequestException('Invalid date format. Please use ISO 8601 format (YYYY-MM-DD).');
    }
    return await this.pregnancyService.getPregnancySymptomLogsByDate(userId, toDate(date));
  }

  @ApiOperation({ summary: 'Create pregnancy symptom log (for user and professional roles )' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Pregnancy symptom log created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'symptom not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @Roles(Role.user, Role.professional)
  @Post('symptom-log')
  async createPregnancySymptomLog(
    @GetUser('id') userId: string,
    @Body() dto: CreatePregnacySymsDto,
  ) {
    return await this.pregnancyService.createPregnancySymptomLog(userId, dto);
  }

  @ApiOperation({ summary: 'Update pregnancy symptom log (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pregnancy symptom log updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy symptom log not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'symptom not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'logId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom log to update' })
  @Roles(Role.user, Role.professional)
  @Patch('symptom-log/:logId')
  async updatePregnancySymptomLog(
    @GetUser('id') userId: string,
    @Param('logId') logId: string,
    @Body() dto: UpdatePregnacySymsDto,
  ) {
    return await this.pregnancyService.updatePregnancySymptomLog(userId, logId, dto);
  }

  @ApiOperation({ summary: 'Delete pregnancy symptom log (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pregnancy symptom log deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy symptom log not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'logId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom log to delete' })
  @Roles(Role.user, Role.professional)
  @Delete('symptom-log/:logId')
  async deletePregnancySymptomLog(
    @GetUser('id') userId: string,
    @Param('logId') logId: string,
  ) {
    return await this.pregnancyService.deletePregnancySymptomLog(userId, logId);
  }

  @ApiOperation({ summary: 'Get pregnancy symptom observation by ID (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns the pregnancy symptom observation for the specified ID',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy symptom observation not found for the specified ID',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'observationId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom observation to fetch' })
  @Roles(Role.user, Role.professional)
  @Get('symptom-observation/:observationId')
  async getPregnancySymptomObservationById(
    @GetUser('id') userId: string,
    @Param('observationId') observationId: string,
  ) {
    return await this.pregnancyService.getPregnancySymptomObservationById(userId, observationId);
  }

  @ApiOperation({ summary: 'Create pregnancy symptom observation (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Pregnancy symptom observation created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Symptom not found',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'logId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom log the new symptom observation will be added' })
  @Roles(Role.user, Role.professional)
  @Post('symptom-observation/:logId')
  async createPregnancySymptomObservation(
    @GetUser('id') userId: string,
    @Param('logId') logId: string,
    @Body() dto: CreateLogPregnancySymptomDto,
  ) {
    return await this.pregnancyService.createPregnancySymptomObservation(userId, logId, dto);
  }

  @ApiOperation({ summary: 'Update pregnancy symptom observation (for user and professional roles)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pregnancy symptom observation updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy symptom observation not found',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Symptom not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'observationId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom observation to update' })
  @Roles(Role.user, Role.professional)
  @Patch('symptom-observation/:observationId')
  async updatePregnancySymptomObservation(
    @GetUser('id') userId: string,
    @Param('observationId') observationId: string,
    @Body() dto: UpdateLogPregnancySymptomDto,
  ) {
    return await this.pregnancyService.updatePregnancySymptomObservation(userId, observationId, dto);
  }

  @ApiOperation({ summary: 'Delete pregnancy symptom observation (for user and professional users)' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pregnancy symptom observation deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Pregnancy symptom observation not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Bad request',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiParam({ name: 'observationId', type: String, example: '123e4567-e89b-12d3-a456-426614174000', description: 'ID of the pregnancy symptom observation to delete' })
  @Roles(Role.user, Role.professional)
  @Delete('symptom-observation/:observationId')
  async deletePregnancySymptomObservation(
    @GetUser('id') userId: string,
    @Param('observationId') observationId: string,
  ) {
    return await this.pregnancyService.deletePregnancySymptomObservation(userId, observationId);
  }

}
