import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { TwoDayService } from './two-day.service';
import { JwtGuard } from 'src/auth/guard';
import { GetUser, Roles } from 'src/auth/decorator';
import { TwoDayDto, TwoDayUpdateDto } from './dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { Role } from 'src/auth/enum';
import { FertilityTrackingTypeGuard } from 'src/fertility-tracking-type/guard';
import { FertilityTrackingType } from 'src/fertility-tracking-type/decorator';

@ApiTags('Two Day Method')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, FertilityTrackingTypeGuard)
@Roles(Role.user, Role.professional)
@FertilityTrackingType('two-day')
@Controller('two-day')
export class TwoDayController {
    constructor(private service: TwoDayService) {}

    @ApiOperation({ summary: 'Get all two day datas for user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    async getTwoDay(@GetUser('id') userId : string){
        return this.service.getTwoDay(userId);
    }

    @ApiOperation({ summary: 'Get fertility status based on two day data' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Fertility status fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get('fertility-status')
    async getFertilityStatus(@GetUser('id') userId : string){
        return this.service.getFertilityStatus(userId);
    }
    
    @ApiOperation({ summary: 'Get two day data by id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get(':id')
    async getTwoDayById(@GetUser('id') userId : string, @Param('id') twoDayId: string){
        return this.service.getTwoDayById(userId, twoDayId);
    }

    @ApiOperation({ summary: 'Create two day data' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Record created successfully' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    async createTwoDay(@GetUser('id') userId : string, @Body() twoDayDto: TwoDayDto){
        return this.service.createTwoDay(userId, twoDayDto);
    }

    @ApiOperation({ summary: 'Update two day data' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch(':id')
    async updateTwoDay(@GetUser('id') userId : string, @Param('id') twoDayId: string, @Body() twoDayDto: TwoDayUpdateDto){
        return this.service.updateTwoDay(userId, twoDayId, twoDayDto);
    }

    @ApiOperation({ summary: 'Delete two day data' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete(':id')
    async deleteTwoDay(@GetUser('id') userId : string, @Param('id') twoDayId: string){
        return this.service.deleteTwoDay(userId, twoDayId);
    }
}
