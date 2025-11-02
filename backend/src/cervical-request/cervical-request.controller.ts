import {
    Controller,
    Post,
    Body,
    Param,
    Delete,
    Get,
    UseGuards,
    InternalServerErrorException,
    ForbiddenException,
    NotFoundException,
    Patch,
    HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { CervicalRequestService } from './cervical-request.service';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { CervicalRequestStatusDto } from './dto';
import { Role, Mode } from 'src/auth/enum';

@ApiTags('Cervical Requests')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Controller('cervical-request')
export class CervicalRequestController {
    constructor(private readonly cervicalRequestService: CervicalRequestService) {}

    @Roles(Role.user)
    @Modes(Mode.ADULT)
    @Post('send/:receiverId')
    @ApiOperation({ summary: 'Send a cervical request to a doctor' })
    @ApiParam({ name: 'receiverId', type: String, description: 'Doctor user ID' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Cervical request sent' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Request already sent or receiver is not a doctor' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async sendCervicalRequest(
        @GetUser('id') senderId: string,
        @Param('receiverId') receiverId: string,
    ) {
        try {
            return await this.cervicalRequestService.sendCervicalRequest(senderId, receiverId);
        } catch (error) {
            if (error instanceof ForbiddenException || error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(Role.user)
    @Modes(Mode.ADULT)
    @Get('sent')
    @ApiOperation({ summary: 'Get cervical requests sent by the user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of sent cervical requests' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical Requests not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getSentCervicalRequests(@GetUser('id') userId: string) {
        try {
            return await this.cervicalRequestService.getSentCervicalRequests(userId);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(Role.professional)
    @Get('received')
    @ApiOperation({ summary: 'Get cervical requests received by the user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of received cervical requests' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical Requests not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getReceivedCervicalRequests(@GetUser('id') userId: string) {
        try {
            return await this.cervicalRequestService.getReceivedCervicalRequests(userId);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(Role.user)
    @Modes(Mode.ADULT)
    @Delete(':requestId')
    @ApiOperation({ summary: 'Delete a cervical request sent by the user' })
    @ApiParam({ name: 'requestId', type: String, description: 'Cervical request ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical request deleted' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Not authorized to delete this request' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical request not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteCervicalRequest(@GetUser('id') userId: string, @Param('requestId') requestId: string) {
        try {
            return await this.cervicalRequestService.deleteCervicalRequest(requestId, userId);
        } catch (error) {
            if (error instanceof ForbiddenException || error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(Role.professional)
    @Patch('respond/:requestId')
    @ApiOperation({ summary: 'Respond to a cervical request (accept/reject)' })
    @ApiParam({ name: 'requestId', type: String, description: 'Cervical request ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical request response sent' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Not authorized or already responded' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical request not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async respondToCervicalRequest(
        @GetUser('id') userId: string,
        @Param('requestId') requestId: string,
        @Body() dto: CervicalRequestStatusDto,
    ) {
        try {
            return await this.cervicalRequestService.sendCervicalRequestResponse(requestId, userId, dto.status);
        } catch (error) {
            if (error instanceof ForbiddenException || error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(Role.user)
    @Modes(Mode.ADULT)
    @Get('patient/relation')
    @ApiOperation({ summary: 'Get cervical relations for the patient' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of cervical relations' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No cervical relations found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getCervicalRelationsForPatient(@GetUser('id') userId: string) {
        try {
            return await this.cervicalRequestService.getCervicalRelationsForPatient(userId);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(Role.professional)
    @Get('doctor/relation')
    @ApiOperation({ summary: 'Get cervical relations for the doctor' })
    @ApiResponse({ status: HttpStatus.OK, description: 'List of cervical relations' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No cervical relations found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getCervicalRelationsForDoctor(@GetUser('id') userId: string) {
        try {
            return await this.cervicalRequestService.getCervicalRelationsForDoctor(userId);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(Role.user)
    @Modes(Mode.ADULT)
    @Delete('patient/relation/:doctorId')
    @ApiOperation({ summary: 'Delete cervical relation with a doctor from patient side' })
    @ApiParam({ name: 'doctorId', type: String, description: 'Doctor user ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical relation deleted' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical relation not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteCervicalRelation(
        @GetUser('id') userId: string,
        @Param('doctorId') doctorId: string,
    ) {
        try {
            return await this.cervicalRequestService.deleteCervicalRelationFromPatientSide(userId, doctorId);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

    @Roles(Role.professional)
    @Delete('doctor/relation/:patientId')
    @ApiOperation({ summary: 'Delete cervical relation with a patient from doctor side' })
    @ApiParam({ name: 'patientId', type: String, description: 'Patient user ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Cervical relation deleted' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Cervical relation not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async deleteCervicalRelationFromDoctorSide(
        @GetUser('id') userId: string,
        @Param('patientId') patientId: string,
    ) {
        try {
            return await this.cervicalRequestService.deleteCervicalRelationFromDoctorSide(userId, patientId);
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new InternalServerErrorException(error.message);
        }
    }

}