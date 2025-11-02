import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { NotificationService } from 'src/notification/notification.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SchedulerService {
    constructor(private notificationService: NotificationService, private prisma: PrismaService) { }

    @Cron('*/1 * * * *') // every minute
    async checkReminders() {
        const now = new Date();
        const upcoming = new Date(now.getTime() + 60000); // next 1 min

        const dueContraceptives = await this.prisma.contraceptiveReminder.findMany({
            where: {
                scheduleDate: {
                    gte: now,
                    lte: upcoming,
                },
            },
        });

        for (const reminder of dueContraceptives) {
            await this.notificationService.createAndSendNotification(reminder.userId, { message: `Reminder for contraceptive: ${reminder.reminderId}`, notificationType: 'reminder' });
        }

        // Repeat for medicalRepo, vaccinationRepo, ...
    }
}
