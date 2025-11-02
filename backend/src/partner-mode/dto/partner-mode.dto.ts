import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsISO8601, IsNotEmpty, IsObject, IsOptional, IsString } from "class-validator";

export class SendCodeDto {
    @ApiProperty(
        { example: "example@example.com", description: "Email of the partner to send the code to" }
    )
    @IsEmail()
    @IsNotEmpty()
    email: string;
}

export class BePartnerDto {
    @ApiProperty({ example: 123456, description: "Partner code received via email" })
    @IsNotEmpty()
    @IsString()
    code: string;
}

export class CreatePartnerInfoDto {

    @ApiProperty({ example: "Melat", description: "First name of the partner" })
    @IsString()
    @IsNotEmpty()
    firstName: string;

    @ApiPropertyOptional({ example: "Smith", description: "Last name of the partner" })
    @IsString()
    @IsOptional()
    lastName?: string;

    @ApiProperty({ example: '1990-01-01', description: 'Date of Birth in YYYY-MM-DD format' })
    @Transform(({ value }) => {
        const date = new Date(value);
        // Set time to 00:00:00 UTC
        date.setUTCHours(0, 0, 0, 0);
        return date.toISOString(); // Returns in "YYYY-MM-DDT00:00:00.000Z"
    })
    @IsISO8601()
    @IsNotEmpty()
    dateOfBirth: Date;
}

export class UpdatePartnerInfoDto {

    @ApiPropertyOptional({ example: "Melat", description: "First name of the partner" })
    @IsString()
    @IsOptional()
    firstName: string;

    @ApiPropertyOptional({ example: "Smith", description: "Last name of the partner" })
    @IsString()
    @IsOptional()
    lastName?: string;

    @ApiPropertyOptional({ example: '1990-01-01', description: 'Date of Birth in YYYY-MM-DD format' })
    @Transform(({ value }) => {
        const date = new Date(value);
        // Set time to 00:00:00 UTC
        date.setUTCHours(0, 0, 0, 0);
        return date.toISOString(); // Returns in "YYYY-MM-DDT00:00:00.000Z"
    })
    @IsISO8601()
    @IsOptional()
    dateOfBirth: Date;
}