import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtGuard } from 'src/auth/guard';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { NutritionalTrackingService } from './nutritional-tracking.service';
import { GetUser, Roles } from 'src/auth/decorator';
import { NutritionalTrackingDto, UpdateNutritionalTrackingDto } from './dto';
import { Role } from 'src/auth/enum';

@ApiTags('Nutritional Tracking')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard)
@Roles(Role.user, Role.professional)
@Controller('nutritional-tracking')
export class NutritionalTrackingController {
    constructor(private service: NutritionalTrackingService) { }

    @ApiOperation({ summary: 'Get all nutritional tracking data' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Returns all nutritional tracking data' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No nutritional tracking data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Get()  
    async getNutritionalTracking(@GetUser('id') userId: string) {
        return await this.service.getNutritionalTracking(userId);
    }

    @ApiOperation({ summary: 'Get a specific nutritional tracking data by ID' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Returns a specific nutritional tracking data' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No nutritional tracking data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Get(':id')
    async getNutritionalTrackingById(@GetUser('id') userId: string, @Param('id') nutritionId: string) {
        return await this.service.getNutritionalTrackingById(userId, nutritionId);
    }

    @ApiOperation({ summary: 'Create a new nutritional tracking data' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Nutritional tracking data created successfully' })
    @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Nutritional tracking data already exists for the date' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Post()
    async createNutritionalTracking(@GetUser('id') userId: string, @Body() nutritionalTrackingDto: NutritionalTrackingDto) {
        return await this.service.createNutritionalTracking(userId, nutritionalTrackingDto);
    }

    @ApiOperation({ summary: 'Update a nutritional tracking data' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Nutritional tracking data updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Nutritional tracking data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Patch(':id')
    async updateNutritionalTracking(@GetUser('id') userId: string, @Param('id') nutritionId: string, @Body() nutritionalTrackingDto: UpdateNutritionalTrackingDto) {
        return await this.service.updateNutritionalTracking(userId, nutritionId, nutritionalTrackingDto);
    }

    @ApiOperation({ summary: 'Delete a nutritional tracking data' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Nutritional tracking data deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Nutritional tracking data not found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Internal server error' })
    @Delete(':id')
    async deleteNutritionalTracking(@GetUser('id') userId: string, @Param('id') nutritionId: string) {
        return await this.service.deleteNutritionalTracking(userId, nutritionId);
    }
}
