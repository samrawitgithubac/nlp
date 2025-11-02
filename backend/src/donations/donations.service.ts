import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { chapaService } from '../chapa-gateway/chapa.service';
import { CreateDonationDto } from './dto/donations.dto';
import { Role, InternalRole } from '../auth/enum/auth.enum';

@Injectable()
export class DonationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chapaService: chapaService,
  ) {}

  async createDonation(userId: string, dto: CreateDonationDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Chapa requires tx_ref <= 50 chars. Use a short, unique reference
    const shortUser = (userId || '').replace(/-/g, '').slice(0, 8);
    const rand = Math.random().toString(36).slice(2, 8);
    const txRef = `don-${Date.now()}-${shortUser}-${rand}`; // ~33 chars
    const paymentData = {
      amount: dto.amount,
      currency: 'ETB', // Assuming Ethiopian Birr; adjust as needed
      email: user.email || 'donor@example.com',
      first_name: user.firstName,
      last_name: user.lastName,
      tx_ref: txRef,
      callback_url: 'https://your-app.com/donations/callback',
      return_url: 'https://your-app.com/donation-success',
      reason: dto.note || 'General community donation',
      userId: userId,
    };

    const paymentResponse =
      await this.chapaService.initializePayment(paymentData);

    // Store donation transaction (even if payment is pending)
    const donation = await this.prisma.donationTransaction.create({
      data: {
        donorId: userId,
        amount: dto.amount,
        note: dto.note,
        txRef: txRef,
      },
    });

    return {
      donation,
      payment: paymentResponse.response,
      txRef: paymentResponse.tx_ref,
    };
  }

  async getUserDonationHistory(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.donationTransaction.findMany({
      where: { donorId: userId },
      orderBy: { timestamp: 'desc' },
    });
  }

  async getAllDonations(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
    if (!user) throw new NotFoundException('User not found');
    if (user.role.type !== InternalRole.admin)
      throw new ForbiddenException('Admin role required');

    return this.prisma.donationTransaction.findMany({
      include: {
        donor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      orderBy: { timestamp: 'desc' },
    });
  }
}
