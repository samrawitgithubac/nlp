import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CalanderRythmService } from './calander-rythm.service';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { CalanderRythmDto, CalanderRythmUpdateDto } from './dto';
import { JwtGuard, RoleModeGuard } from 'src/auth/guard';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { Mode, Role } from 'src/auth/enum';
import { FertilityTrackingTypeGuard } from 'src/fertility-tracking-type/guard';
import { FertilityTrackingType } from 'src/fertility-tracking-type/decorator';

@ApiTags('Calander Rythm Method')
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleModeGuard, VerificationGuard, FertilityTrackingTypeGuard)
@Roles(Role.user, Role.professional)
@Modes(Mode.ADOLESCENCE, Mode.ADULT)
@FertilityTrackingType('calander-rythm')
@Controller('calander-rythm')
export class CalanderRythmController {
    constructor(private service: CalanderRythmService) {}

    @ApiOperation({ summary: 'Get all calander rythm records for the user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Records fetched successfully' })
    @ApiResponse({status: HttpStatus.NOT_FOUND, description: "data not found"})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    getCalanderRythms() {
        return this.service.getCalanderRythms();
    }

    @ApiOperation({ summary: 'Get calander rythm record by id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record fetched successfully' })
    @ApiResponse({status: HttpStatus.NOT_FOUND, description: "data not found"})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid parameters' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get(':id')
    getCalanderRythmById(@GetUser('id') userId: string, @Param('id') calanderRythmId: string) {
        return this.service.getCalanderRythmById(userId, calanderRythmId);
    }

    @ApiOperation({ summary: 'Create new calander rythm record' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Record created successfully' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    createCalanderRythm(@GetUser('id') userId: string, @Body() calanderRythmDto: CalanderRythmDto) {
        return this.service.createCalanderRythm(userId, calanderRythmDto);
    }

    @ApiOperation({ summary: 'Update calander rythm record by id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch(':id')
    updateCalanderRythm(@GetUser('id') userId: string, @Param('id') calanderRythmId: string, @Body() calanderRythmDto: CalanderRythmUpdateDto) {
        return this.service.updateCalanderRythm(userId, calanderRythmId, calanderRythmDto);
    }

    @ApiOperation({ summary: 'Delete calander rythm record by id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad Request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete(':id')
    deleteCalanderRythm(@GetUser('id') userId: string, @Param('id') calanderRythmId: string) {
        return this.service.deleteCalanderRythm(userId, calanderRythmId);
    }
}
