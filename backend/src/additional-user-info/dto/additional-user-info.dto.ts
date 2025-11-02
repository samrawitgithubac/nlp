import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsArray, IsEnum, IsISO8601, IsNotEmpty, IsOptional, IsString, IsUUID, Validate, ValidateNested, ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { InstitutionType, MaritalStatus, Profession, Religion, Sex, Mode } from "src/auth/enum";

export class AdditionalUserInfoDto {

    @ApiPropertyOptional({ example: '1990-01-01', description: 'Date of Birth in YYYY-MM-DD format' })
    @Transform(({ value }) => {
        const date = new Date(value);
        // Set time to 00:00:00 UTC
        date.setUTCHours(0, 0, 0, 0);
        return date.toISOString(); // Returns in "YYYY-MM-DDT00:00:00.000Z"
    })
    @IsISO8601()
    @IsOptional()
    dob: Date;

    @ApiPropertyOptional({ enum: MaritalStatus, example: MaritalStatus.single, description: 'Marital status of the user' })
    @IsEnum(MaritalStatus)
    @IsOptional()
    maritalStatus: MaritalStatus;

}

export class RequiredProfessionalUserInfo {
    @IsEnum(Profession)
    @IsOptional()
    @ApiPropertyOptional({ enum: Profession, description: 'profession for the user' })
    profession: Profession;

    @IsString()
    @IsOptional()
    @ApiProperty({ example: '123456789', description: 'license number for the user' })
    licenseNumber: string;
}

export class RequiredUserInfo {

    @ApiProperty({
        enum: Sex, 
        description: 'sex of the user',
        example: Sex.female
    })
    @IsNotEmpty()
    @IsEnum(Sex)
    sex: Sex;

    @IsEnum(Religion)
    @IsOptional()
    @ApiPropertyOptional({ enum: Religion, description: 'religion for the user' })
    religion: string;

}

export class RequiredInstitutionInfoDto {

    @IsString()
    @IsOptional()
    @ApiProperty({ example: '1234567', description: 'license of the institution' })
    license: string;

    @IsEnum(InstitutionType)
    @IsOptional()
    @ApiProperty({ enum: InstitutionType, example: InstitutionType.hospital })
    type: InstitutionType;

}


