import {
    Controller,
    Get,
    Param,
    Query,
    ParseIntPipe,
    DefaultValuePipe,
    HttpStatus,
    HttpException,
    InternalServerErrorException,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { ParentSymptomTrackingService } from './parent-symptom-tracking.service';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { Role, Mode } from 'src/auth/enum';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';

@ApiTags('Parent Symptom Tracking')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Controller('parent-symptom-tracking')
export class ParentSymptomTrackingController {
    constructor(private readonly service: ParentSymptomTrackingService) {}

    @Modes(Mode.PARENT)
    @Get(':relationId/symptoms')
    @ApiOperation({ summary: 'Get paginated symptom entries for a child relation' })
    @ApiParam({ name: 'relationId', required: true, description: 'Relation id for the child' })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Page size', example: 5 })
    @ApiQuery({ name: 'cursor', required: false, type: Number, description: 'Cursor (id) for pagination' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Paginated symptom data returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No symptom data found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getChildSymptoms(
        @GetUser('id') parentId: string,
        @Param('relationId') relationId: string,
        @Query('limit', new DefaultValuePipe(5), ParseIntPipe) limit: number,
        @Query('cursor') cursor?: string,
    ) {
        try {
            const cursorNum = cursor ? parseInt(cursor, 10) : undefined;
            return await this.service.getChildSymptomData(parentId, relationId, limit, cursorNum);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException('Internal server error');
        }
    }

    @Modes(Mode.PARENT)
    @Get(':relationId/symptoms/:symptomId')
    @ApiOperation({ summary: 'Get a single symptom entry by id for a child relation' })
    @ApiParam({ name: 'relationId', required: true, description: 'Relation id for the child' })
    @ApiParam({ name: 'symptomId', required: true, description: 'Symptom entry id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Symptom entry returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Symptom entry not found' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getChildSymptomById(
        @GetUser('id') parentId: string,
        @Param('relationId') relationId: string,
        @Param('symptomId', ParseIntPipe) symptomId: number,
    ) {
        try {
            return await this.service.getChildSymptomById(parentId, relationId, symptomId);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException('Internal server error');
        }
    }

    @Modes(Mode.PARENT)
    @Get(':relationId/symptoms/by-date')
    @ApiOperation({ summary: 'Get symptom entries for a child relation by date' })
    @ApiParam({ name: 'relationId', required: true, description: 'Relation id for the child' })
    @ApiQuery({ name: 'date', required: true, description: 'Date (ISO) to filter symptom entries by' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Symptom entries for the date returned' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No symptom data found for the date' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    async getChildSymptomsByDate(
        @GetUser('id') parentId: string,
        @Param('relationId') relationId: string,
        @Query('date') dateStr: string,
    ) {
        try {
            const date = new Date(dateStr);
            return await this.service.getChildSymptomByDate(parentId, relationId, date);
        } catch (err) {
            if (err instanceof HttpException) throw err;
            throw new InternalServerErrorException('Internal server error');
        }
    }
}
