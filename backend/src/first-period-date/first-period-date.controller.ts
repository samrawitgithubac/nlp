import { Body, Controller, Delete, Get, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { FirstPeriodDateService } from './first-period-date.service';
import { JwtGuard, RoleModeGuard } from 'src/auth/guard';
import { GetUser, Modes, Roles } from 'src/auth/decorator';
import { FirstPeriodDateDto } from './dto';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { VerificationGuard} from 'src/auth/guard/verification.guard';
import { Mode, Role } from 'src/auth/enum';

@ApiTags('First Period Date')
@ApiBearerAuth()
@UseGuards(JwtGuard, RoleModeGuard, VerificationGuard)
@Roles(Role.user, Role.professional)
@Modes(Mode.ADOLESCENCE, Mode.ADULT)
@Controller('first-period-date')
export class FirstPeriodDateController {
    constructor (private service: FirstPeriodDateService){}

    @ApiOperation({summary: 'Get all first period date record for the user'})
    @ApiResponse({ status: HttpStatus.OK, description: "records fetched successfully"})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    getFirstPeriodDate(@GetUser('id') userId: string){
        return this.service.getFirstPeriodDate(userId)
    }

    @ApiOperation({summary: 'Get a specific first period date record by ID'})
    @ApiResponse({ status: HttpStatus.OK, description: 'record fetched successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get(':id')
    getFirstPeriodDateById(@GetUser('id') userId: string, @Param('id') firstPeriodDateId: string) {
        return this.service.getFirstPeriodDateById(userId, firstPeriodDateId)
    }

    @ApiOperation({summary: 'Create a new first period date record'})
    @ApiResponse({ status: HttpStatus.CREATED, description: 'record created successfully'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    createFirstPeriodDate(@GetUser('id') userId: string, @Body() firstPeriodDateDto: FirstPeriodDateDto) {
        return this.service.createFirstPeriodDate(userId, firstPeriodDateDto)
    }

    @ApiOperation({summary: 'Update first period date record of the specified first period date id'})
    @ApiResponse({ status: HttpStatus.OK, description: 'record updated successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch(':id')
    updateFirstPeriodDate(@GetUser('id') userId: string, @Param('id') firstDatePeriodId: string, @Body() firstPeriodDateDto: FirstPeriodDateDto){
        return this.service.updateFirstPeriodDate(userId, firstDatePeriodId, firstPeriodDateDto)
    }

    @ApiOperation({summary: 'Delete first period date record of the specified first period date id'})
    @ApiResponse({ status: HttpStatus.OK, description: 'record deleted successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete(':id')
    deleteFirstPeriodDate(@GetUser('id') userId: string, @Param('id') firstPeriodDateId: string) {
        return this.service.deleteFirstPeriodDate(userId, firstPeriodDateId)
    }
}
