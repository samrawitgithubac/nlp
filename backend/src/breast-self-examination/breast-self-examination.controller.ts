// src/breast-self-exam/breast-self-exam.controller.ts

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  HttpStatus
} from '@nestjs/common';
import { BreastSelfExaminationService } from './breast-self-examination.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { JwtGuard } from 'src/auth/guard';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { CreateBreastSelfExaminationRequestDTO, ObservationDTO, UpdateBreastSelfExaminationRequestDTO, UpdateObservationDTO } from './dto';
import { Mode, Role } from 'src/auth/enum';

@ApiTags('Breast Self-Examination')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard)
@Roles(Role.user, Role.professional)
@Modes(Mode.ADULT)
@Controller('breast-self-exam')
export class BreastSelfExaminationController {
  constructor(private readonly breastSelfExamService: BreastSelfExaminationService) { }

  @ApiOperation({ summary: "Retrieve self-exams for a user" })
  @ApiResponse({ status: HttpStatus.OK, description: "Records fetched successfully" })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: "No data found" })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: "Internal server error" })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified" })
  @Get()
  getBreastSelfExams(@GetUser('id') userId: string) {
    return this.breastSelfExamService.getBreastSelfExaminations(userId);
  }

  @ApiOperation({ summary: "Retrieve a specific self-exam record" })
  @ApiResponse({ status: HttpStatus.OK, description: "Record fetched successfully" })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: "No data found" })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: "Internal server error" })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified" })
  @Get(':breastSelfExamId')
  getBreastSelfExaminationById(
    @GetUser('id') userId: string,
    @Param('breastSelfExamId') breastSelfExamId: string
  ) {
    return this.breastSelfExamService.getBreastSelfExaminationById(userId, breastSelfExamId);
  }

  @ApiOperation({ summary: "Create a new breast self-exam record" })
  @ApiResponse({ status: HttpStatus.CREATED, description: "Self-exam record created successfully" })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: "Date exists for this date" })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: "Internal server error" })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified" })
  @Post()
  createBreastSelfExamination(
    @GetUser('id') userId: string,
    @Body() dto: CreateBreastSelfExaminationRequestDTO
  ) {
    return this.breastSelfExamService.createBreastSelfExamination(userId, dto);
  }

  @ApiOperation({ summary: "Update a breast self-exam record" })
  @ApiResponse({ status: HttpStatus.OK, description: "Self-exam record updated successfully" })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: "No data found" })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: "Internal server error" })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified" })
  @Patch(':breastSelfExamId')
  updateBreastSelfExamination(
    @GetUser('id') userId: string,
    @Param('breastSelfExamId') breastSelfExamId: string,
    @Body() dto: UpdateBreastSelfExaminationRequestDTO
  ) {
    return this.breastSelfExamService.updateBreastSelfExamination(userId, breastSelfExamId, dto);
  }

  @ApiOperation({ summary: "Add an examination observation on existing breast self-exam record" })
  @ApiResponse({ status: HttpStatus.OK, description: "observation added successfully" })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: "No data found for breastSelfExam with the provided breastSelfExamId" })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request. Observation already exists for this examination with provide breastSelfExamId, method, symptom' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: "Internal server error" })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified" })
  @Post(':breastSelfExamId')
  addBreastSelfExamObservation(@GetUser('id') userId: string, @Param('breastSelfExamId') breastSelfExamId: string, @Body() obs: ObservationDTO) {
    return this.breastSelfExamService.addBreastSelfExamObservation(userId, breastSelfExamId, obs);
  }

  @ApiOperation({ summary: "Update an examination observation" })
  @ApiResponse({ status: HttpStatus.OK, description: "observation updated successfully" })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: "No data found for breastSelfExam with the provided breastSelfExamId, Observation doesn't exists with the provided breastSelfExamId" })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: "Internal server error" })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified" })
  @Patch(':breastSelfExamId/:observationId')
  updateBreastSelfExamObservation(@GetUser('id') userId: string, @Param('breastSelfExamId') breastSelfExamId: string, @Param('observationId') observationId: string, @Body() obs: UpdateObservationDTO) {
    return this.breastSelfExamService.updateBreastSelfExamObservation(userId, breastSelfExamId, observationId, obs);
  }

  @ApiOperation({ summary: "Delete an examination observation" })
  @ApiResponse({ status: HttpStatus.OK, description: "observation deleted successfully" })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: "No data found for breastSelfExam with the provided breastSelfExamId, Observation doesn't exists with the provided breastSelfExamId" })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: "Internal server error" })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified" })
  @Delete(':breastSelfExamId/:observationId')
  deleteBreastSelfExamObservation(@GetUser('id') userId: string, @Param('breastSelfExamId') breastSelfExamId: string, @Param('observationId') observationId: string) {
    return this.breastSelfExamService.deleteBreastSelfExamObservation(userId, breastSelfExamId, observationId);
  }

  @ApiOperation({ summary: "Delete a breast self-exam record" })
  @ApiResponse({ status: HttpStatus.OK, description: "Self-exam record deleted successfully" })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: "No data found" })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: "Internal server error" })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified" })
  @Delete(':breastSelfExamId')
  deleteBreastSelfExamination(
    @GetUser('id') userId: string,
    @Param('breastSelfExamId') breastSelfExamId: string
  ) {
    return this.breastSelfExamService.deleteBreastSelfExamination(userId, breastSelfExamId);
  }
}
