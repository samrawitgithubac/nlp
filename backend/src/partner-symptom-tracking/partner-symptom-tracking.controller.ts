import {
    Controller,
    Get,
    Param,
    Query,
    HttpException,
    HttpStatus,
    UseGuards,
} from '@nestjs/common';
import { PartnerSymptomTrackingService } from './partner-symptom-tracking.service';
import {
    ApiTags,
    ApiOperation,
    ApiParam,
    ApiQuery,
    ApiOkResponse,
    ApiNotFoundResponse,
    ApiInternalServerErrorResponse,
    ApiBearerAuth,
} from '@nestjs/swagger';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { Role, Mode } from 'src/auth/enum';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';

@ApiTags('Partner Symptom Tracking')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Controller('partner-symptom-tracking')
export class PartnerSymptomTrackingController {
    constructor(private readonly service: PartnerSymptomTrackingService) { }

    @Modes(Mode.PARTNER)
    @Get()
    @ApiOperation({ summary: 'Get partner symptoms (paginated)' })
    @ApiQuery({ name: 'limit', required: false, description: 'Number of items to return', type: Number })
    @ApiQuery({ name: 'cursor', required: false, description: 'Cursor (id) for pagination', type: Number })
    @ApiOkResponse({ description: 'Paginated symptom entries' })
    @ApiNotFoundResponse({ description: 'No symptom data found for the specified partner.' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async getPartnerSymptoms(
        @GetUser('id') partnerId: string,
        @Query('limit') limitQuery?: string,
        @Query('cursor') cursorQuery?: string,
    ) {
        try {
            const limit = limitQuery ? parseInt(limitQuery, 10) : 5;
            const cursor = cursorQuery ? parseInt(cursorQuery, 10) : undefined;
            return await this.service.getPartnerSymptom(partnerId, limit, cursor);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Modes(Mode.PARTNER)
    @Get('date/:date')
    @ApiOperation({ summary: 'Get partner symptoms for a specific date' })
    @ApiParam({ name: 'date', required: true, description: 'Date in ISO format (YYYY-MM-DD or full ISO string)' })
    @ApiOkResponse({ description: 'Symptom entries for the given date' })
    @ApiNotFoundResponse({ description: 'No symptom data found for the specified partner and date.' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async getPartnerSymptomByDate(
        @GetUser('id') partnerId: string,
        @Param('date') dateParam: string,
    ) {
        try {
            const date = new Date(dateParam);
            if (isNaN(date.getTime())) {
                throw new HttpException('Invalid date format', HttpStatus.BAD_REQUEST);
            }
            return await this.service.getPartnerSymptomDate(partnerId, date);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    @Modes(Mode.PARTNER)
    @Get('/:symptomId')
    @ApiOperation({ summary: 'Get a partner symptom by ID' })
    @ApiParam({ name: 'symptomId', required: true, description: 'Symptom entry ID', type: Number })
    @ApiOkResponse({ description: 'Symptom entry' })
    @ApiNotFoundResponse({ description: 'No symptom data found for the specified partner and symptom ID.' })
    @ApiInternalServerErrorResponse({ description: 'Internal server error' })
    async getPartnerSymptomById(
        @GetUser('id') partnerId: string,
        @Param('symptomId') symptomIdParam: string,
    ) {
        try {
            const symptomId = parseInt(symptomIdParam, 10);
            return await this.service.getPartnerSymptomById(partnerId, symptomId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}