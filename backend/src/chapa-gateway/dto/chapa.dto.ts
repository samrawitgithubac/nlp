import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNumber, IsString } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({ example: 1 })
  @IsString()
  userId: string;

  @ApiProperty({ example: 150 })
  @IsNumber()
  amount: number;

  @ApiProperty({ example: 'John' })
  @IsString()
  first_name: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  last_name: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'ETB' })
  @IsString()
  currency: string;

  @ApiProperty({ example: 912345678 })
  @IsNumber()
  PhoneNumber: number;

  @ApiProperty({ example: 'subscription' })
  @IsString()
  reason: string;
}
