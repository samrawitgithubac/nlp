import { HttpException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class chapaService {
  private readonly chapaSecretKey = process.env.CHAPA_SECRET;
  private readonly httpTimeoutMs = 15000;
  constructor(private prisma: PrismaService) {}

  private async delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private isTransientNetworkError(error: any): boolean {
    const code = error?.code || error?.cause?.code;
    return (
      code === 'EAI_AGAIN' ||
      code === 'ECONNRESET' ||
      code === 'ETIMEDOUT' ||
      code === 'ENOTFOUND' ||
      code === 'EHOSTUNREACH'
    );
  }

  async initializePayment(paymentData: any) {
    try {
      console.log('Loaded CHAPA_SECRET:', this.chapaSecretKey);
      if (!this.chapaSecretKey) {
        throw new HttpException(
          {
            success: false,
            message: 'CHAPA_SECRET is not configured',
          },
          500,
        );
      }

      let response: any;
      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          response = await axios.post(
            'https://api.chapa.co/v1/transaction/initialize',
            paymentData,
            {
              headers: {
                Authorization: `Bearer ${this.chapaSecretKey}`,
                'Content-Type': 'application/json',
              },
              timeout: this.httpTimeoutMs,
            },
          );
          break;
        } catch (err) {
          if (this.isTransientNetworkError(err) && attempt < maxAttempts) {
            const backoffMs = 500 * attempt * attempt;
            console.log(
              `Transient network error (${err?.code}). Retrying in ${backoffMs}ms...`,
            );
            await this.delay(backoffMs);
            continue;
          }
          throw err;
        }
      }
      if (response.data.status == 'success') {
        try {
          // Persist only if a PaymentData model exists in Prisma schema
          await (this.prisma as any).paymentData?.create({
            data: {
              tx_ref: paymentData.tx_ref,
              userId: paymentData.userId,
              note: paymentData.reason,
              Amount: paymentData.amount,
            },
          });
        } catch (persistError) {
          console.log(
            'Skipping payment persistence:',
            (persistError as any)?.message,
          );
        }
      }
      return { response: response.data, tx_ref: paymentData.tx_ref };
    } catch (error) {
      console.log(error);
      const errData = error.response?.data || { message: error.message };
      const statusCode = error.response?.status || 500;
      throw new HttpException(
        {
          success: false,
          message: 'Error initializing payment',
          error: errData,
        },
        statusCode,
      );
    }
  }

  //
  async verifyPayment(tx_ref: string) {
    try {
      let response: any;
      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          response = await axios.get(
            `https://api.chapa.co/v1/transaction/verify/${tx_ref}`,
            {
              headers: {
                Authorization: `Bearer ${this.chapaSecretKey}`,
              },
              timeout: this.httpTimeoutMs,
            },
          );
          break;
        } catch (err) {
          if (this.isTransientNetworkError(err) && attempt < maxAttempts) {
            const backoffMs = 500 * attempt * attempt;
            console.log(
              `Transient network error (${err?.code}). Retrying in ${backoffMs}ms...`,
            );
            await this.delay(backoffMs);
            continue;
          }
          throw err;
        }
      }

      const { status, data } = response.data;

      if (status === 'success' && data.status === 'success') {
        return {
          success: true,
          message: 'Payment verified successfully',
          data: {
            tx_ref: data.tx_ref,
            amount: data.amount,
            currency: data.currency,
            customer: data.customer,
            payment_type: data.payment_type,
            created_at: data.created_at,
          },
        };
      } else {
        return {
          success: false,
          message: 'Payment not verified or failed',
          data: response.data,
        };
      }
    } catch (error) {
      console.log(error);
      const errData = error.response?.data || {};
      const statusCode = error.response?.status || 500;
      throw new HttpException(
        {
          success: false,
          message: 'Error verifying payment',
          error: errData,
        },
        statusCode,
      );
    }
  }
}
