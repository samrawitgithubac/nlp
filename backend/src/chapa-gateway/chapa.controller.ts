import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { chapaService } from './chapa.service';
import { CreatePaymentDto } from './dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('Payments')
@Controller('payments')
export class chapaController {
  constructor(private readonly chapaService: chapaService) {}

  @Post('initialize')
  @ApiOperation({ summary: 'Initialize Chapa payment' })
  @ApiResponse({ status: 201, description: 'Payment initialized successfully' })
  @ApiBody({ type: CreatePaymentDto })
  initialize(@Body() body: CreatePaymentDto) {
    const tx_ref = `tx-${Date.now()}`;
    const paymentData = {
      ...body,
      tx_ref,
      callback_url: 'https://google.com/payments/callback',
      return_url: 'https://facebook.com/payment-success',
    };
    return this.chapaService.initializePayment(paymentData);
  }

  @Get('verify')
  @ApiOperation({ summary: 'Verify Chapa payment by tx_ref' })
  @ApiResponse({ status: 200, description: 'Payment verification result' })
  @ApiQuery({
    name: 'tx_ref',
    required: true,
    type: String,
    description: 'Transaction reference ID to verify',
    example: 'tx-1720123456',
  })
  verify(@Query('tx_ref') tx_ref: string) {
    return this.chapaService.verifyPayment(tx_ref);
  }
}
