import { Body, Controller, Delete, Get, Post, Put, Query, UseGuards, Param, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppointmentService } from './appointment.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { FilterMedicalStaffDto } from './dto/filter-medical-staff.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/decorator/roles.decorator';
import { GetUser as User } from '../auth/decorator/get-user.decorator';
import { Role } from '../auth/enum/auth.enum';

@ApiTags('Appointment')
@Controller('appointment')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Get('medical-staff')
  @Roles(Role.user)
  @ApiOperation({ summary: 'View available professionals with optional filters' })
  @ApiResponse({ status: 200, description: 'professionals retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only users can view professionals' })
  async getAvailableMedicalStaff(
    @Query() dto: FilterMedicalStaffDto,
    @User() user: { id: string; role: { type: string } },
  ) {
    return this.appointmentService.getAvailableMedicalStaff(dto);
  }

  @Post()
  @Roles(Role.user)
  @ApiOperation({ summary: 'Create a new medical counseling appointment' })
  @ApiResponse({ status: 201, description: 'Appointment created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only users can create appointments' })
  @ApiResponse({ status: 400, description: 'Bad Request: Invalid professional or slot' })
  async createAppointment(
    @Body() dto: CreateAppointmentDto,
    @User() user: { id: string; role: { type: string } },
  ) {
    return this.appointmentService.createAppointment(user.id, dto);
  }

  @Put(':medCounId')
  @Roles(Role.user)
  @ApiOperation({ summary: 'Update an existing appointment' })
  @ApiResponse({ status: 200, description: 'Appointment updated successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only users can update their appointments' })
  @ApiResponse({ status: 400, description: 'Bad Request: Invalid professional or slot' })
  @ApiResponse({ status: 404, description: 'Not Found: Appointment not found' })
  async updateAppointment(
    @Param('medCounId') medCounId: string,
    @Body() dto: UpdateAppointmentDto,
    @User() user: { id: string; role: { type: string } },
  ) {
    return this.appointmentService.updateAppointment(medCounId, user.id, dto);
  }

  @Delete(':medCounId')
  @Roles(Role.user)
  @ApiOperation({ summary: 'Delete an appointment' })
  @ApiResponse({ status: 200, description: 'Appointment deleted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only users can delete their appointments' })
  @ApiResponse({ status: 404, description: 'Not Found: Appointment not found' })
  async deleteAppointment(
    @Param('medCounId') medCounId: string,
    @User() user: { id: string; role: { type: string } },
  ) {
    return this.appointmentService.deleteAppointment(medCounId, user.id);
  }

  @Get()
  @Roles(Role.user)
  @ApiOperation({ summary: 'View user’s appointments' })
  @ApiResponse({ status: 200, description: 'Appointments retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only users can view their appointments' })
  async getUserAppointments(@User() user: { id: string; role: { type: string } }) {
    return this.appointmentService.getUserAppointments(user.id);
  }
}