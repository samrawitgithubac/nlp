import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard } from 'src/auth/guard';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { FitnessTrackingService } from './fitness-tracking.service';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { FitnessTrackingDto, UpdateFitnessTrackingDto } from './dto/fitness-tracking.dto';
import { Mode, Role } from 'src/auth/enum';

@ApiTags( 'Fitness Tracking')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard)
@Roles(Role.user, Role.professional)
@Modes(Mode.ADULT, Mode.ADOLESCENCE)
@Controller('fitness-tracking')
export class FitnessTrackingController {
    constructor (private service: FitnessTrackingService) {}

    @ApiOperation({summary: 'Get all fitness tracking record for the user'})
    @ApiResponse({ status: HttpStatus.OK, description: 'records fetched successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error'})
    @ApiResponse({status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified"})
    @Get()
    async getFitnessTracking(@GetUser('id') userId: string){
        return this.service.getFitnessTracking(userId)
    }

    @ApiOperation({summary: 'Get a specific fitness tracking record by ID'})
    @ApiResponse({ status: HttpStatus.OK, description: 'record fetched successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error'})
    @ApiResponse({status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified"})
    @Get(':id')
    async getFitnessTrackingById(@GetUser('id') userId: string, @Param('id') fitnessId: string){
        return this.service.getFitnessTrackingById(fitnessId, userId)
    }

    @ApiOperation({summary: 'Create a new fitness tracking record'})
    @ApiResponse({ status: HttpStatus.CREATED, description: 'record created successfully'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Data already exists for this date'})
    @ApiResponse({status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error'})
    @ApiResponse({status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified"})
    @Post()
    async createFitnessTracking(@GetUser('id') userId: string, @Body() fitnessTrackingDto: FitnessTrackingDto){
        return this.service.createFitnessTracking(userId, fitnessTrackingDto)
    }

    @ApiOperation({ summary: 'Update fitness tracking record'})
    @ApiResponse({ status: HttpStatus.OK, description: 'record updated successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error'})
    @ApiResponse({status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified"})
    @Patch(':id')
    async updateFitnessTracking(@GetUser('id') userId: string, @Param('id') fitnessId: string, @Body() fitnessTrackingDto: UpdateFitnessTrackingDto){
        return this.service.updateFitnessTracking(userId, fitnessId, fitnessTrackingDto)
    }

    @ApiOperation({ summary: 'Delete fitness tracking record'})
    @ApiResponse({ status: HttpStatus.OK, description: 'record deleted successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error'})
    @ApiResponse({status: HttpStatus.UNAUTHORIZED, description: "Unauthorized, email or phone number not verified"})
    @Delete(':id')
    async deleteFitnessTracking(@GetUser('id') userId: string, @Param('id') fitnessId: string){
        return this.service.deleteFitnessTracking(userId, fitnessId)
    }
}
