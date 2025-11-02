import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { BasalBodyTempService } from './basal-body-temp.service';
import { JwtGuard, RoleModeGuard } from 'src/auth/guard';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { BasalBodyTempDto, BasalBodyTempUpdateDto } from './dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { Mode, Role } from 'src/auth/enum';
import { FertilityTrackingTypeGuard } from 'src/fertility-tracking-type/guard';
import { FertilityTrackingType } from 'src/fertility-tracking-type/decorator';

@ApiTags('Basal Body Temperature Method')
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleModeGuard, VerificationGuard, FertilityTrackingTypeGuard)
@Roles(Role.user, Role.professional)
@Modes(Mode.ADOLESCENCE, Mode.ADULT)
@FertilityTrackingType('basal-body-temp')
@Controller('basal-body-temp')
export class BasalBodyTempController {
    constructor(private basalBodyTempService: BasalBodyTempService) {}
    @ApiOperation({ summary: 'Get all basal body temperature records for the user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Records fetched successfully' })
    @ApiResponse({status: HttpStatus.NOT_FOUND, description: "data not found"})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    async getBasalBodyTemp(@GetUser('id') userId: string) {
        return this.basalBodyTempService.getBasalBodyTemp(userId);
    }
    
    @ApiOperation({ summary: 'Get fertility status based on basal body temperature' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Fertility status fetched successfully' })
    @ApiResponse({status: HttpStatus.NOT_FOUND, description: "data not found to determine fertility"})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get('fertility-status')
    @Get('fertility-status')
    async getFertilityStatus(@GetUser('id') userId: string) {
        return this.basalBodyTempService.getFertilityStatus(userId);
    }
    
    @ApiOperation({ summary: 'Get a specific basal body temperature record by ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid parameters' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get(':id')
    async getBasalBodyTempById(@GetUser('id') userId: string, @Param('id') basalBodyTempId: string) {
        return this.basalBodyTempService.getBasalBodyTempById(userId, basalBodyTempId);
    }
    
    @ApiOperation({ summary: 'Create a new basal body temperature record' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Record created successfully' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid data provided' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    async createBasalBodyTemp(@GetUser('id') userId: string, @Body() basalBodyTempDto: BasalBodyTempDto) {
        return this.basalBodyTempService.createBasalBodyTemp(userId, basalBodyTempDto);
    }

    @ApiOperation({ summary: 'Update basal body temperature record of the specified basal body temp id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid data provided' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch(':id')
    async updateBasalBodyTemp(@GetUser('id') userId: string, @Param('id') basalBodyTempId: string, @Body() basalBodyTempDto: BasalBodyTempUpdateDto) {
        return this.basalBodyTempService.updateBasalBodyTemp(userId, basalBodyTempId, basalBodyTempDto);
    }

    @ApiOperation({ summary: 'Delete basal body temperature record of the specified basal body temp id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid data provided' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete(':id')
    async deleteBasalBodyTemp(@GetUser('id') userId: string, @Param('id') basalBodyTempId: string) {
        return this.basalBodyTempService.deleteBasalBodyTemp(userId, basalBodyTempId);
    }
}
