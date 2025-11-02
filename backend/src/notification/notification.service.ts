import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { NotificationDto } from './dto';
import { NotificationGateway } from './notification.gateway';

@Injectable()
export class NotificationService {
    constructor(private prisma: PrismaService, private gateway: NotificationGateway) { }

    async getNotifications(userId: string) {
        try {
            // Fetch notifications by user id
            const notifications = await this.prisma.notification.findMany({
                where: {
                    userId: userId
                }
            });
            return notifications;
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async getNotificationById(userId: string, notificationId: string) {
        try {
            // Fetch notification by id
            const notification = await this.prisma.notification.findUnique({
                where: {
                    notificationId: notificationId,
                    userId: userId
                }
            });
            return notification;
        } catch (error) {
            throw new InternalServerErrorException(error.message);

        }
    }

    async notify(userId: string, notification: any) {
        this.gateway.sendNotificationToUser(userId, notification);
    }

    async createAndSendNotification(userId: string, notificationDto: NotificationDto) {
        try {
            // Create a new notification
            const notification = await this.prisma.notification.create({
                data: {
                    userId: userId,
                    message: notificationDto.message,
                    notificationType: notificationDto.notificationType
                }
            });
            await this.notify("user123", notification);
            return notification;
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }

    async updateNotification(notificationId: string, message: string) {
        try {
            // Update notification by id
            const notification = await this.prisma.notification.update({
                where: {
                    notificationId: notificationId
                },
                data: {
                    message: message
                }
            });
            return notification;
        } catch (error) {
            throw new InternalServerErrorException(error.message);

        }
    }

    async markNotificationAsRead(userId: string, notificationId: string) {
        try {
            // check if notification exists
            const notification = await this.prisma.notification.findUnique({
                where: {
                    notificationId: notificationId,
                    userId: userId
                }
            });
            if (!notification) {
                return new NotFoundException('Notification not found');
            }
            // Mark notification as read
            return await this.prisma.notification.update({
                where: {
                    notificationId: notificationId,
                    userId: userId
                },
                data: {
                    isRead: true
                }
            });
        } catch (error) {
            throw new InternalServerErrorException(error.message);

        }
    }

    async deleteNotification(userId: string, notificationId: string) {
        try {
            // check if notification exists
            const notification = await this.prisma.notification.findUnique({
                where: {
                    notificationId: notificationId,
                    userId: userId
                }
            });
            if (!notification) {
                return new NotFoundException('Notification not found');
            }
            // Delete notification by id
            return await this.prisma.notification.delete({
                where: {
                    notificationId: notificationId,
                    userId: userId
                }
            });
        } catch (error) {
            throw new InternalServerErrorException(error.message);
        }
    }
}
