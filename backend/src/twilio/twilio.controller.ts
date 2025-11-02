import { Body, Controller, Post } from '@nestjs/common';
import { TwilioService } from './twilio.service';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Twilio')
@Controller('twilio')
export class TwilioController {

    constructor(private twilioService: TwilioService) {}

    @ApiOperation({ summary: 'Register user via SMS' })
    @Post('sms-register')
    smsRegistration(@Body() body: any) {
        return this.twilioService.smsRegistration(body);
    }
}
