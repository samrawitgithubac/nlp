import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { SentMessageInfo } from 'nodemailer';

@Injectable()
export class EmailService {
  // Create a nodemailer transporter
  private transporter: nodemailer.Transporter;

  constructor(private config: ConfigService) {
    // Initialize the transporter
    this.transporter = nodemailer.createTransport({
      host: this.config.get("EMAIL_HOST"), // Gmail SMTP host
      port: this.config.get("EMAIL_PORT"),              // Port for TLS
      secure: true,          // Use TLS (secure: false for port 587)
      auth: {
        user: this.config.get("EMAIL_USER"), // Your Gmail address
        pass: this.config.get("EMAIL_PASSWORD"),       // Use an App Password here
      },
    });
  }

  async sendMail(to: string, subject: string, html: string): Promise<SentMessageInfo> {
    try {
      // Send email
      const info = await this.transporter.sendMail({
        from: '"Tena Link" <tena.link.eth@gmail.com>', // Sender's name and email
        to,                                            // Recipient email
        subject,                                       // Email subject
        html,                                          // Email content (HTML)
      });

      return info;
    } catch (error) {
      throw error;
    }
  }
}
