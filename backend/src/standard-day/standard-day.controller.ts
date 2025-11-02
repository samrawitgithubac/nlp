import { Controller, Delete, Get, Patch, Post, UseGuards, Param, Body, HttpStatus } from '@nestjs/common';
import { JwtGuard } from 'src/auth/guard/jwt.guard';
import { GetUser, Roles } from 'src/auth/decorator';
import { StandardDayService } from './standard-day.service';
import { StandardDayDto, StandardDayUpdateDto } from './dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { Role } from 'src/auth/enum';
import { FertilityTrackingTypeDto } from 'src/fertility-tracking-type/dto';
import { FertilityTrackingType } from 'src/fertility-tracking-type/decorator';

@ApiTags('Standard Day Method')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, FertilityTrackingTypeDto)
@Roles(Role.user, Role.professional)
@FertilityTrackingType('standard-day')
@Controller('standard-day')
export class StandardDayController {
    constructor(private service: StandardDayService) {}

    @ApiOperation({ summary: 'Get all standard days for user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Records fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    getStandardDays(@GetUser('id') userId: string) {
        return this.service.getStandardDays(userId);
    }

    @ApiOperation({ summary: 'Get a specific standard day by id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get(':id')
    getStandardDay(@GetUser('id') userId: string, @Param('id') standardDayId: string) {
        return this.service.getStandardDayById(userId, standardDayId);
    }

    @ApiOperation({ summary: 'Create a new standard day' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Record created successfully' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    createStandardDay(@GetUser('id') userId: string, @Body() standardDayDto: StandardDayDto) {
        return this.service.createStandardDay(userId, standardDayDto);
    }

    @ApiOperation({ summary: 'Update a standard day' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch(':id')
    updateStandardDay(@GetUser('id') userId: string, @Param('id') standardDayId: string, @Body() standardDayDto: StandardDayUpdateDto) {
        return this.service.updateStandardDay(userId, standardDayId, standardDayDto);
    }

    @ApiOperation({ summary: 'Delete a standard day' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete(':id')
    deleteStandardDay(@GetUser('id') userId: string, @Param('id') standardDayId: string) {
        return this.service.deleteStandardDay(userId, standardDayId);
    }
}
