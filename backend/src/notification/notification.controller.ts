import { Body, Controller, Delete, Get, HttpStatus, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtGuard } from 'src/auth/guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/auth/decorator';
import { NotificationDto } from './dto';

@ApiTags('Notification')
@ApiBearerAuth()
@UseGuards(JwtGuard)
@Controller('notification')
export class NotificationController {
    constructor( private service: NotificationService) {}

    @ApiOperation({summary: 'Get all notifications for the user'})
    @ApiResponse({ status: HttpStatus.OK, description: 'notifications fetched successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get()
    async getNotifications(@GetUser('id') userId: string){
            const result = await this.service.getNotifications(userId)
            if(!result || result.length === 0){
                throw new NotFoundException('No data found')
            }
            return result
        }

    @ApiOperation({summary: 'Get a specific notification by ID'})
    @ApiResponse({ status: HttpStatus.OK, description: 'notification fetched successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Get(':id')
    async getNotificationById(@GetUser('id') userId: string, @Param('id') notificationId: string){
        const result = await this.service.getNotificationById(userId, notificationId)
        if(!result){
            return new NotFoundException('No data found')
        }
        return result
    }

    @ApiOperation({summary: 'Mark notification as read'})
    @ApiResponse({ status: HttpStatus.OK, description: 'notification marked as read successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Patch('read/:id')
    async markNotificationAsRead(@GetUser('id') userId: string, @Param('id') notificationId: string){
        const result = await this.service.markNotificationAsRead(userId, notificationId)
        if(!result){
            return new NotFoundException('Notification not found')
        }
        return result
    }
    

    @ApiOperation({summary: 'Delete notification by ID'})
    @ApiResponse({ status: HttpStatus.OK, description: 'notification deleted successfully'})
    @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'data not found'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Delete(':id')
    async deleteNotification(@GetUser('id') userId: string, @Param('id') notificationId: string){
        const result = await this.service.deleteNotification(userId, notificationId)
        if(result instanceof NotFoundException){
            return result;
        }
        return result
    }
    
    @ApiOperation({summary: 'Create a new notification'})
    @ApiResponse({ status: HttpStatus.CREATED, description: 'notification created successfully'})
    @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'bad request'})
    @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized, email or phone number not verified' })
    @Post()
    createNotification(@GetUser('id') userId: string, @Body() notificationDto: NotificationDto){
        return this.service.createAndSendNotification(userId, notificationDto)
    }
    
}
