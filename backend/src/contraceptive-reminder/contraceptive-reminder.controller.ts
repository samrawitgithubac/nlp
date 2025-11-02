import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  HttpStatus,
} from '@nestjs/common';
import { ContraceptiveReminderService } from './contraceptive-reminder.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtGuard, RoleModeGuard, VerificationGuard } from 'src/auth/guard';
import { GetUser, Roles } from 'src/auth/decorator';
import {
  CreateContraceptiveReminderRequestDTO,
  UpdateContraceptiveReminderRequestDTO,
} from './dto';
import { Role } from 'src/auth/enum';

@ApiTags('Contraceptive Reminder')
@ApiBearerAuth()
@UseGuards(JwtGuard, VerificationGuard, RoleModeGuard)
@Roles(Role.user, Role.professional)
@Controller('contraceptive-reminder')
export class ContraceptiveReminderController {
  constructor(
    private readonly contraceptiveReminderService: ContraceptiveReminderService,
  ) {}

  @ApiOperation({ summary: 'Retrieve contraceptive reminders for a user' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Reminders fetched successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get()
  getContraceptiveReminders(@GetUser('id') userId: string) {
    return this.contraceptiveReminderService.getContraceptiveReminders(userId);
  }

  @ApiOperation({ summary: 'Retrieve a specific contraceptive reminder' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Reminder fetched successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Get(':reminderId')
  getContraceptiveReminderById(
    @GetUser('id') userId: string,
    @Param('reminderId', ParseIntPipe) reminderId: number,
  ) {
    return this.contraceptiveReminderService.getContraceptiveReminderById(
      userId,
      reminderId,
    );
  }

  @ApiOperation({ summary: 'Create a new contraceptive reminder' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Reminder created successfully',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Reminder already exists for this date',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Post()
  createContraceptiveReminder(
    @GetUser('id') userId: string,
    @Body() dto: CreateContraceptiveReminderRequestDTO,
  ) {
    return this.contraceptiveReminderService.createContraceptiveReminder(
      userId,
      dto,
    );
  }

  @ApiOperation({ summary: 'Update a contraceptive reminder' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Reminder updated successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Reminder already exists for this date',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Patch(':reminderId')
  updateContraceptiveReminder(
    @GetUser('id') userId: string,
    @Param('reminderId', ParseIntPipe) reminderId: number,
    @Body() dto: UpdateContraceptiveReminderRequestDTO,
  ) {
    return this.contraceptiveReminderService.updateContraceptiveReminder(
      userId,
      reminderId,
      dto,
    );
  }

  @ApiOperation({ summary: 'Delete a contraceptive reminder' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Reminder deleted successfully',
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'No data found' })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized, email or phone number not verified',
  })
  @Delete(':reminderId')
  deleteContraceptiveReminder(
    @GetUser('id') userId: string,
    @Param('reminderId', ParseIntPipe) reminderId: number,
  ) {
    return this.contraceptiveReminderService.deleteContraceptiveReminder(
      userId,
      reminderId,
    );
  }
}
