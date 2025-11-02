import { Body, Controller, Get, Param, UseGuards, Post, Patch, Delete, HttpStatus } from '@nestjs/common';
import { SymptothermalService } from './symptothermal.service';
import { JwtGuard } from 'src/auth/guard';
import { GetUser, Roles } from 'src/auth/decorator';
import { SymptothermalDto, SymptothermalUpdateDto } from './dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { VerificationGuard } from 'src/auth/guard/verification.guard';
import { Role } from 'src/auth/enum';
import { FertilityTrackingTypeGuard } from 'src/fertility-tracking-type/guard';
import { FertilityTrackingType } from 'src/fertility-tracking-type/decorator';

@ApiTags('Symptothermal Method')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, FertilityTrackingTypeGuard)
@Roles(Role.user, Role.professional)
@FertilityTrackingType('symptothermal')
@Controller('symptothermal')
export class SymptothermalController {
    constructor (private service: SymptothermalService){}

    @ApiOperation({ summary: 'Get all symptothermal for user' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Records fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    getSymptothermal(@GetUser('id') userId: string){
        return this.service.getSymptothermal(userId);
    }

    @ApiOperation({ summary: 'Get fertility status for user based on symptothermal data' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Fertility status fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get('fertility-status')    
    getFertilityStatus(@GetUser('id') userId: string){
        return this.service.getFertilityStatus(userId);
    }
    
    @ApiOperation({ summary: 'Get a specific symptothermal by id' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record fetched successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get(':id') 
    getSymptothermalById(@GetUser('id') userId: string, @Param('id') symptothermalId: string){
        return this.service.getSymptothermalById(userId, symptothermalId);
    }

    @ApiOperation({ summary: 'Create a new symptothermal' })
    @ApiResponse({ status: HttpStatus.CREATED, description: 'Record created successfully' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    createSymptothermal(@GetUser('id') userId: string, @Body() symptothermal: SymptothermalDto){
        return this.service.createSymptothermal(userId, symptothermal);
    }

    @ApiOperation({ summary: 'Update a symptothermal' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record updated successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch(':id')
    updateSymptothermal(@GetUser('id') userId: string, @Param('id') symptothermalId: string, @Body() symptothermal: SymptothermalUpdateDto){
        return this.service.updateSymptothermal(userId, symptothermalId, symptothermal);
    }

    @ApiOperation({ summary: 'Delete a symptothermal' })
    @ApiResponse({ status: HttpStatus.OK, description: 'Record deleted successfully' })
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Bad request' })
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete(':id')
    deleteSymptothermal(@GetUser('id') userId: string, @Param('id') symptothermalId: string){
        return this.service.deleteSymptothermal(userId, symptothermalId);
    }
}
