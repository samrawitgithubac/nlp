import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsEmail, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPhoneNumber, IsString, Validate, ValidateNested } from "class-validator";
// import { FemaleRequirementsValidator } from "src/auth/dto";
import { InstitutionType, MaritalStatus, Profession, Religion, Sex } from "src/auth/enum";

export class UpdateUserDto {
    @IsEmail()
    @IsOptional()
    @ApiPropertyOptional({ example: 'joedaniel@gmail.com', description: 'email for the user' })
    email: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({ example: 'Bus', description: 'first name for the user' })
    firstName: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({ example: 'Peter', description: 'last name for the user' })
    lastName: string;

    @IsPhoneNumber()
    @IsOptional()
    @ApiPropertyOptional({ example: '+251900000000', description: 'phone number for the user' })
    phoneNo?: string;

    @IsEnum(Sex)
    @IsOptional()
    // @Validate(FemaleRequirementsValidator)
    @ApiPropertyOptional({ example: Sex.male, description: 'sex for the user' })
    sex: Sex;

    @IsDateString()
    @IsOptional()
    @ApiPropertyOptional({ example: '1990-05-18T00:00:00.000Z', description: 'date of birth for the user' })
    dateOfBirth: Date;

    @IsEnum(Religion)
    @IsOptional()
    @ApiPropertyOptional({ enum: Religion, description: 'religion for the user' })
    religion: Religion;

    @IsEnum(MaritalStatus)
    @IsOptional()
    @ApiPropertyOptional({ enum: MaritalStatus, description: 'marital status for the user' })
    maritalStatus: MaritalStatus;

}

export class UpdateProfessionalDto{
    @IsOptional()
    @IsEnum(Profession)
    @ApiPropertyOptional({ example: Profession.nurse, description: 'profession for the user' })
    profession: Profession;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({ example: '123456789', description: 'license number for the user' })
    licenseNumber: string;
}

export class UpdateLocationDto {
    @IsString()
    @IsOptional()
    @ApiPropertyOptional({ example: 'Ethiopia', description: 'Country name' })
    country: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({ example: 'Addis Ababa', description: 'Region name' })
    region: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({ example: 'Addis Ababa', description: 'Zone name' })
    zone: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({ example: '04', description: 'Woreda name' })
    woreda: string;

    @IsOptional()
    @IsString()
    @ApiPropertyOptional({ example: 'Addis Ababa', description: 'City name (optional)' })
    city?: string;

    @IsOptional()
    @IsString()
    @ApiPropertyOptional({ example: '03', description: 'Kebele number (optional)' })
    kebele?: string;

    @IsOptional()
    @IsNumber()
    @ApiPropertyOptional({ example: 11.0825, description: 'Latitude coordinate (optional)' })
    latitude?: number;

    @IsOptional()
    @IsNumber()
    @ApiPropertyOptional({ example: 39.7294, description: 'Longitude coordinate (optional)' })
    longitude?: number;
}

export class UpdateInstitutionDto {
    @IsOptional()
    @IsString()
    @ApiPropertyOptional({ example: 'Teklehaimanot Hospital', description: 'Name of the institution' })
    companyName: string;

    @IsEmail()
    @IsOptional()
    @ApiPropertyOptional({ example: 'contact@hospital.com', description: 'Email of the institution' })
    email: string;

    @IsPhoneNumber()
    @IsOptional()
    @ApiPropertyOptional({ example: '+251911223344', description: 'Phone number of the institution' })
    phoneNo: string;

    @IsString()
    @IsOptional()
    @ApiPropertyOptional({ example: '123456', description: 'password of the institution' })
    password: string;

    @IsOptional()
    @IsString()
    @ApiPropertyOptional({ example: 'LIC-2024-12345', description: 'License of the institution (optional)' })
    license: string;

    @IsEnum(InstitutionType)
    @IsOptional()
    @ApiPropertyOptional({ enum: InstitutionType, example: InstitutionType.hospital })
    type: InstitutionType;
}

export class changePasswordDto {
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'password', description: 'the old password of the account' })
    oldPassword: string;
    @IsString()
    @IsNotEmpty()
    @ApiProperty({ example: 'password1', description: 'the new password of the account' })
    newPassword: string;
}
