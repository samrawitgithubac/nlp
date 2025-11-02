import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { OvulationService } from './ovulation.service';
import { GetUser, Roles } from 'src/auth/decorator';
import { JwtGuard } from 'src/auth/guard';
import { OvulationDto, OvulationUpdateDto } from './dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { Role } from 'src/auth/enum';
import { FertilityTrackingTypeGuard } from 'src/fertility-tracking-type/guard';
import { FertilityTrackingType } from 'src/fertility-tracking-type/decorator';

@ApiTags('Ovulation Method')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, FertilityTrackingTypeGuard)
@Roles(Role.user, Role.professional)
@FertilityTrackingType('ovulation')
@Controller('ovulation')
export class OvulationController {
    constructor(private service: OvulationService) {}

    @ApiOperation({ summary: 'Get ovulation data for user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'record fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    getOvulation(@GetUser('id') userId: string) {
        return this.service.getOvulation(userId);
    }

    @ApiOperation({ summary: 'Get fertility status for user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Get fetility status based on ovulation data' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get('fertility-status')
    getFertilityStatus(@GetUser('id') userId: string) {
        return this.service.getFertilityStatus(userId);
    }

    @ApiOperation({ summary: 'Get a specific ovulation data by ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'record fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get(':ovulationMethodId')
    getOvulationById(@GetUser('id') userId: string, @Param('ovulationMethodId') ovulationMethodId: string) {
        return this.service.getOvulationById(userId, ovulationMethodId);
    }

    @ApiOperation({ summary: 'Create a new ovulation data' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'record created successfully' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    createOvulation(@GetUser('id') userId: string, @Body() ovulationDto: OvulationDto) {
        return this.service.createOvulation(userId, ovulationDto);
    }

    @ApiOperation({ summary: 'Update ovulation data of the specified ovulation id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'record updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch(':ovulationMethodId')
    updateOvulation(@GetUser('id') userId: string,  @Param('ovulationMethodId') ovulationMethodId: string, @Body() ovulationDto: OvulationUpdateDto) {
        return this.service.updateOvulation(userId, ovulationMethodId, ovulationDto);
    }

    @ApiOperation({ summary: 'Delete ovulation data of the specified ovulation id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'record deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete(':ovulationMethodId')
    deleteOvulation(@GetUser('id') userId: string, @Param('ovulationMethodId') ovulationMethodId: string) {
        return this.service.deleteOvulation(userId, ovulationMethodId);
    }
}
