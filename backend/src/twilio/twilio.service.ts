import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TwilioService {
    constructor(private prisma: PrismaService) {}

    async smsRegistration(body: any) {
        // get the user info from the body and split 
        const userInfo = String(body.Body).trim().split(' ');
        // if user info length is different from 3, return invalid format
        if (userInfo.length !== 3) {
            console.log('Invalid format:', body.Body);
            return 'Invalid format';
        }
        // destructure the user info
        const [firstName, lastName, dateOfBirth] = userInfo;
        try {
            // create a new user
            // const user = await this.prisma.user.create({
            //     data: {
            //         phoneNo: body.From,
            //         firstName,
            //         lastName,
            //         dateOfBirth: dateOfBirth
            //     },
            // });
            console.log('User created:');
            return 'User created';
        } catch (error) {
            console.log('Error:', error);
            return 'Error: ' + error.message;
        }
    }
}