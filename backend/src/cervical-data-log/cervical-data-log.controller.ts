import { Body, Controller, Delete, ForbiddenException, Get, HttpStatus, InternalServerErrorException, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CervicalDataLogService } from './cervical-data-log.service';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Mode, Role } from 'src/auth/enum';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { CarePlanDto, CreateGyneHistoryDto, ScreeningDetailsDto, ScreeningResultDto, UpdateCarePlanDto, UpdateGyneHistoryDto, UpdateScreeningDetailsDto, UpdateScreeningResultDto } from './dto';

@ApiTags('Cervical Data Log')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.professional, Role.user)
@Controller('cervical-data-log')
export class CervicalDataLogController {
    constructor(private service: CervicalDataLogService) { }
    
    @ApiOperation({ summary: 'Get all cervical data logs for a specific by patient info id for doctors' })
    @ApiParam({ name: 'patientInfoId', required: true, description: 'The ID of the cervical patient info' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of cervical data logs returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No cervical data logs found for this patient info.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Get(':patientInfoId')
    async getCervicalDataLogs(@GetUser('id') userId: string, @Param('patientInfoId') patientInfoId: string) {
        try {
            return this.service.getCervicalDataLogs(userId, patientInfoId);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Get a specific cervical data log by id for doctors' })
    @ApiParam({ name: 'id', required: true, description: 'The ID of the cervical data log' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical data log returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical data log not found.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Get('log/:id')
    async getCervicalDataLogById(@GetUser('id') userId: string, @Param('id') id: string) {
        try {
            return this.service.getCervicalDataLogById(userId, id);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Get all cervical data logs for a specific patient for patient users' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of cervical data logs returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No cervical data logs found for this patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Modes(Mode.ADULT)
    @Get('patient/logs/')
    async getCervicalDataLogsByPatientId(@GetUser('id') patientId: string) {
        try {
            return this.service.getCervicalDataLogsByPatientId(patientId);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }   
    }

    @ApiOperation({ summary: 'Get a specific cervical data log by id for patient users' })
    @ApiParam({ name: 'id', required: true, description: 'The ID of the cervical data log' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical data log returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical data log not found.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Modes(Mode.ADULT)
    @Get('patient/log/:id')
    async getCervicalDataLogByIdForPatient(@GetUser('id') patientId: string, @Param('id') id: string) {
        try {
            return this.service.getCervicalDataLogByIdForPatient(patientId, id);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }   
    }
    @ApiOperation({ summary: 'Create a cervical data log for a specific patient info for doctors' })
    @ApiParam({ name: 'patientInfoId', required: true, description: 'The ID of the cervical patient info' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Cervical data log created.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical patient info not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Post(':patientInfoId')
    async createCervicalDataLog(@GetUser('id') userId: string, @Param('patientInfoId') patientInfoId: string, @Body() dto: CreateGyneHistoryDto) {
        try {
            return this.service.createCervicalDataLog(userId, patientInfoId, dto);
        } catch (error) {
            if (error instanceof (NotFoundException || ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Update a specific cervical data log by id for doctors' })
    @ApiParam({ name: 'id', required: true, description: 'The ID of the cervical data log' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical data log updated.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical data log not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Patch(':id')
    async updateCervicalDataLog(@GetUser('id') userId: string, @Param('id') id: string, @Body() dto: UpdateGyneHistoryDto) {
        try {
            return this.service.updateCervicalDataLog(userId, id, dto);
        } catch (error) {
            if (error instanceof (NotFoundException || ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Delete a specific cervical data log by id for doctors' })
    @ApiParam({ name: 'id', required: true, description: 'The ID of the cervical data log' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical data log deleted successfully.' }) 
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical data log not found.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Delete(':id')
    async deleteCervicalDataLog(@GetUser('id') userId: string, @Param('id') id: string) {
        try {
            return this.service.deleteCervicalDataLog(userId, id);
        } catch (error) {
            if (error instanceof (NotFoundException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    // Screening Details

    @ApiOperation({ summary: 'Create screening details for a specific gyne history (doctor only)' })
    @ApiParam({ name: 'gyneHistoryId', required: true, description: 'The ID of the gyne history' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Screening details created.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical data log not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Post(':gyneHistoryId/screening-details')
    async createScreeningDetails(
        @GetUser('id') userId: string,
        @Param('gyneHistoryId') gyneHistoryId: string,
        @Body() dto: ScreeningDetailsDto
    ) {
        try {
            return await this.service.createServicalDetails(userId, gyneHistoryId, dto);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Update screening details by id (doctor only)' })
    @ApiParam({ name: 'screeningDetailsId', required: true, description: 'The ID of the screening details' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Screening details updated.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Screening details not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Patch('screening-details/:screeningDetailsId')
    async updateScreeningDetails(
        @GetUser('id') userId: string,
        @Param('screeningDetailsId') screeningDetailsId: string,
        @Body() dto: UpdateScreeningDetailsDto
    ) {
        try {
            return await this.service.UpdateServicalDetails(userId, screeningDetailsId, dto);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Delete screening details by id (doctor only)' })
    @ApiParam({ name: 'screeningDetailsId', required: true, description: 'The ID of the screening details' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Screening details deleted successfully.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Screening details not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Delete('screening-details/:screeningDetailsId')
    async deleteScreeningDetails(
        @GetUser('id') userId: string,
        @Param('screeningDetailsId') screeningDetailsId: string
    ) {
        try {
            return await this.service.deleteScreeningDetails(userId, screeningDetailsId);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    // Screening Results

    @ApiOperation({ summary: 'Create screening result for a specific gyne history (doctor only)' })
    @ApiParam({ name: 'gyneHistoryId', required: true, description: 'The ID of the gyne history' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Screening result created.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical data log not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Post(':gyneHistoryId/screening-results')
    async createScreeningResult(
        @GetUser('id') userId: string,
        @Param('gyneHistoryId') gyneHistoryId: string,
        @Body() dto: ScreeningResultDto
    ) {
        try {
            return await this.service.createServicalResults(userId, gyneHistoryId, dto);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Update screening result by id (doctor only)' })
    @ApiParam({ name: 'screeningResultId', required: true, description: 'The ID of the screening result' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Screening result updated.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Screening result not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Patch('screening-results/:screeningResultId')
    async updateScreeningResult(
        @GetUser('id') userId: string,
        @Param('screeningResultId') screeningResultId: string,
        @Body() dto: UpdateScreeningResultDto
    ) {
        try {
            return await this.service.UpdateServicalResults(userId, screeningResultId, dto);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Delete screening result by id (doctor only)' })
    @ApiParam({ name: 'screeningResultId', required: true, description: 'The ID of the screening result' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Screening result deleted successfully.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Screening result not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Delete('screening-results/:screeningResultId')
    async deleteScreeningResult(
        @GetUser('id') userId: string,
        @Param('screeningResultId') screeningResultId: string
    ) {
        try {
            return await this.service.deleteScreeningResults(userId, screeningResultId);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    // Care Plan

    @ApiOperation({ summary: 'Create care plan for a specific gyne history (doctor only)' })
    @ApiParam({ name: 'gyneHistoryId', required: true, description: 'The ID of the gyne history' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Care plan created.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical data log not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Post(':gyneHistoryId/care-plan')
    async createCarePlan(
        @GetUser('id') userId: string,
        @Param('gyneHistoryId') gyneHistoryId: string,
        @Body() dto: CarePlanDto
    ) {
        try {
            return await this.service.createServicalCarePlan(userId, gyneHistoryId, dto);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Update care plan by id (doctor only)' })
    @ApiParam({ name: 'carePlanId', required: true, description: 'The ID of the care plan' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Care plan updated.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Care plan not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Patch('care-plan/:carePlanId')
    async updateCarePlan(
        @GetUser('id') userId: string,
        @Param('carePlanId') carePlanId: string,
        @Body() dto: UpdateCarePlanDto
    ) {
        try {
            return await this.service.UpdateServicalCarePlan(userId, carePlanId, dto);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @ApiOperation({ summary: 'Delete care plan by id (doctor only)' })
    @ApiParam({ name: 'carePlanId', required: true, description: 'The ID of the care plan' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Care plan deleted successfully.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Care plan not found.' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'No cervical relation found between doctor and patient.' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    @Roles(Role.professional)
    @Delete('care-plan/:carePlanId')
    async deleteCarePlan(
        @GetUser('id') userId: string,
        @Param('carePlanId') carePlanId: string
    ) {
        try {
            return await this.service.deleteCarePlan(userId, carePlanId);
        } catch (error) {
            if (error instanceof (NotFoundException) || error instanceof (ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

}
