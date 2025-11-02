import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    UseGuards,
    HttpStatus,
    InternalServerErrorException,
    NotFoundException,
    ConflictException,
    ForbiddenException,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiParam,
    ApiBody,
} from '@nestjs/swagger';
import { CervicalPatientInfoService } from './cervical-patient-info.service';
import { CervicalPatientInfoDto } from './dto';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { Role } from 'src/auth/enum';
import { GetUser, Roles } from 'src/auth/decorator';

@ApiTags('Cervical Patient Info')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.professional, Role.user)
@Controller('cervical-patient-info')
export class CervicalPatientInfoController {
    constructor(private readonly service: CervicalPatientInfoService) {}

    @Get()
    @ApiOperation({ summary: 'Get all cervical patient infos for the doctor' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of cervical patient infos returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No cervical patient infos found.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    async getAll(@GetUser('id') userId: string) {
        try {
            return await this.service.getCervicalPatientInfos(userId);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get cervical patient info by id' })
    @ApiParam({ name: 'id', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical patient info returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical patient info not found.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    async getById(@GetUser('id') userId: string, @Param('id') id: string) {
        try {
            return await this.service.getCervicalPatientInfoById(userId, id);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @Get('patient/:patientId')
    @ApiOperation({ summary: 'Get cervical patient info by patient id' })
    @ApiParam({ name: 'patientId', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical patient info returned.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical patient info not found.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    async getByPatientId(@GetUser('id') userId: string, @Param('patientId') patientId: string) {
        try {
            return await this.service.getCervicalPatientInfoByPatientId(userId, patientId);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @Post(':patientId')
    @ApiOperation({ summary: 'Create cervical patient info' })
    @ApiParam({ name: 'patientId', required: true })
    @ApiBody({ type: CervicalPatientInfoDto })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Cervical patient info created.' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Cervical patient info already exists.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Patient not found.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    async create(
        @GetUser('id') userId: string,
        @Param('patientId') patientId: string,
        @Body() dto: CervicalPatientInfoDto,
    ) {
        try {
            return await this.service.createCervicalPatientInfo(userId, patientId, dto);
        } catch (error) {
            if (error instanceof (NotFoundException || ConflictException || ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update cervical patient info' })
    @ApiParam({ name: 'id', required: true })
    @ApiBody({ type: CervicalPatientInfoDto })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical patient info updated.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical patient info not found.' })
    @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Cervical patient info with this record number already exists.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    async update(
        @GetUser('id') userId: string,
        @Param('id') id: string,
        @Body() dto: CervicalPatientInfoDto,
    ) {
        try {
            return await this.service.updateCervicalPatientInfo(userId, id, dto);
        } catch (error) {
            if (error instanceof (NotFoundException || ConflictException || ForbiddenException)) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete cervical patient info' })
    @ApiParam({ name: 'id', required: true })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical patient info deleted.' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical patient info not found.' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error.' })
    async delete(@GetUser('id') userId: string, @Param('id') id: string) {
        try {
            return await this.service.deleteCervicalPatientInfo(userId, id);
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new InternalServerErrorException('Internal server error: ' + error.message);
        }
    }
}
