import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDateString, IsEmail, IsEnum, IsInt, isNotEmpty, IsNotEmpty, IsNumber, IsOptional, IsPhoneNumber, IsString, Matches, MaxLength, MinLength, registerDecorator, Validate, ValidateNested, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { InstitutionType, MaritalStatus, Profession, Religion, Sex } from "../enum/auth.enum";

// Custom validator for requirement of email or Phone Number
@ValidatorConstraint({ name: 'isEmailOrPhoneRequired', async: false })
class IsEmailOrPhoneRequiredConstraint implements ValidatorConstraintInterface {
  validate(_: any, args: ValidationArguments) {
    const { email, phoneNo } = args.object as any;
    return !!email || !!phoneNo; // Returns true if at least one is provided
  }

  defaultMessage() {
    return 'Either email or phoneNo must be provided';
  }
}

// Decorator to apply the custom validation constraint
function IsEmailOrPhoneRequired() {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: { message: 'Either email or phoneNo must be provided' },
      constraints: [],
      validator: IsEmailOrPhoneRequiredConstraint,
    });
  };
}

// Custom validator for female-specific requirements
// @ValidatorConstraint({ name: 'FemaleRequirements', async: false })
// export class FemaleRequirementsValidator implements ValidatorConstraintInterface {
//   validate(value: any, args: ValidationArguments) {
//     const object = args.object as SignUpDto;

//     // Skip validation for ProfessionalSignUpDto
//     if (object instanceof ProfessionalSignUpDto) {
//       return true;
//     }

//     // If sex is female, dateOfBirth and maritalStatus must be provided
//     if (object.sex === Sex.female) {
//       return !!object.dateOfBirth && !!object.maritalStatus;
//     }
//     return true; // No restrictions if sex is not female
//   }

//   defaultMessage(args: ValidationArguments) {
//     const object = args.object as SignUpDto;

//     // If sex is female, specify which field is missing
//     if (object.sex === Sex.female) {
//       if (!object.dateOfBirth && !object.maritalStatus) {
//         return 'dateOfBirth and maritalStatus are required when sex is female';
//       }
//       else if (!object.dateOfBirth) {
//         return 'dateOfBirth is required when sex is female';
//       }
//       else if (!object.maritalStatus) {
//         return 'maritalStatus is required when sex is female';
//       }
//     }

//     return 'Validation failed';
//   }
// }

export function IsStrongPassword(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isStrongPassword',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, _args: ValidationArguments) {
          if (typeof value !== 'string') return false;

          // Length policy
          if (value.length < 8 || value.length > 20) return false;

          // Required character checks
          const hasUpperCase = /[A-Z]/.test(value);
          const hasLowerCase = /[a-z]/.test(value);
          const hasNumber = /\d/.test(value);
          const hasSpecialChar = /[@$!%*?&]/.test(value);

          // Excluded characters
          const validChars = /^[A-Za-z\d@$!%*?& ]+$/.test(value);

          return (
            hasUpperCase &&
            hasLowerCase &&
            hasNumber &&
            hasSpecialChar &&
            validChars
          );
        },
        defaultMessage(_args: ValidationArguments) {
          return 'Password must be 8–20 characters long, include uppercase, lowercase, number, special character (@, $, !, %, *, ?, &), and must not contain invalid symbols.';
        },
      },
    });
  };
}



export class SignUpDto {
  @IsEmail()
  @IsOptional()
  @ApiProperty({ example: 'bethy@gmail.com', description: 'email for the user' })
  email: string;


  @IsString()
  // @IsStrongPassword({ 
  //   message: 'Password must be 8–20 characters long, include uppercase, lowercase, number, special character (@, $, !, %, *, ?, &), and must not contain spaces or invalid symbols.' 
  // })
  @IsNotEmpty()
  @ApiProperty({ example: 'password', description: 'password for the user' })
  password: string;

  @IsString()
  @ApiProperty({ example: 'bethel', description: 'first name for the user' })
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @ApiProperty({ example: 'tamrat', description: 'last name for the user' })
  @IsNotEmpty()
  lastName: string;

  @IsPhoneNumber()
  @IsOptional()
  @ApiProperty({ example: '+251900000000', description: 'phone number for the user' })
  phoneNo?: string;

  @IsEnum(Sex)
  @IsNotEmpty()
  // @Validate(FemaleRequirementsValidator)
  @ApiProperty({ enum: Sex, description: 'sex for the user', example: Sex.female })
  sex: Sex;

  // @IsDateString()
  // @IsOptional()
  // @ApiProperty({ example: '1990-05-18T00:00:00.000Z', description: 'date of birth for the user' })
  // dateOfBirth: Date;

  @IsEnum(Religion)
  @IsOptional()
  @ApiPropertyOptional({ enum: Religion, description: 'religion for the user' })
  religion: Religion;

  // @IsEnum(MaritalStatus)
  // @IsOptional()
  // @ApiPropertyOptional({ enum: MaritalStatus, description: 'marital status for the user' })
  // maritalStatus: MaritalStatus;

  @IsEmailOrPhoneRequired()
  validateFields?: string;
}

export class ProfessionalSignUpDto extends SignUpDto {

  @IsEnum(Profession)
  @IsNotEmpty()
  @ApiPropertyOptional({ enum: Profession, description: 'profession for the user' })
  profession: Profession;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: '123456789', description: 'license number for the user' })
  licenseNumber: string;
}

export class LocationDto {
  @IsString()
  @ApiProperty({ example: 'Ethiopia', description: 'Country name' })
  country: string;

  @IsString()
  @ApiProperty({ example: 'Amhara', description: 'Region name' })
  region: string;

  @IsString()
  @ApiProperty({ example: 'North Wollo', description: 'Zone name' })
  zone: string;

  @IsString()
  @ApiProperty({ example: 'Woldiya', description: 'Woreda name' })
  woreda: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: 'Lalibela', description: 'City name (optional)' })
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

export class InstitutionSignUpDto {
  @IsNotEmpty()
  @ApiProperty({ example: 'St. Gabriel Hospital', description: 'Name of the institution' })
  companyName: string;

  @IsEmail()
  @IsOptional()
  @ApiProperty({ example: 'contact@hospital.com', description: 'Email of the institution' })
  email: string;

  @IsPhoneNumber()
  @IsOptional()
  @ApiProperty({ example: '+251911223344', description: 'Phone number of the institution' })
  phoneNo: string;

  @IsString()
  // @IsStrongPassword({ 
  //   message: 'Password must be 8–20 characters long, include uppercase, lowercase, number, special character (@, $, !, %, *, ?, &), and must not contain invalid symbols.' 
  // })
  @IsNotEmpty()
  @ApiProperty({ example: '123456', description: 'password of the institution' })
  password: string;

  @IsString()
  @ApiProperty({ example: 'LIC-2024-12345', description: 'License of the institution (optional)' })
  license: string;

  @IsEnum(InstitutionType)
  @IsNotEmpty()
  @ApiProperty({ enum: InstitutionType, example: InstitutionType.hospital })
  type: InstitutionType;

  @IsOptional()
  @ValidateNested()
  @Type(() => LocationDto)
  @ApiProperty({ type: LocationDto })
  location: LocationDto;

  @IsEmailOrPhoneRequired()
  validateFields?: string;
}

export class SignInDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ example: 'bethy@gmail.com', description: 'email for the user' })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'password', description: 'password for the user' })
  password: string;
}

export class RefreshTokenDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: "sdfghjklwertyuioxcvbnm,ertyuiocvbnmtyuio,.tyuiodfghj", description: "refresh token" })
  refreshToken: string;
}
export class EmailDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ example: 'JohnDoe@gmail.com', description: 'email for the user' })
  email: string;
}

export class EmailOtpDto extends EmailDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: "7FDC34", description: "OTP sent via email." })
  otp: string;
}

export class PhoneNoDto {
  @IsPhoneNumber()
  @IsNotEmpty()
  @ApiProperty({ example: '+234455565', description: 'email for the user' })
  phoneNo: string;
}

export class PhoneNoOtpDto extends PhoneNoDto {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ example: "7FDC34", description: "OTP sent via email." })
  otp: string;
}

export class ResetPassDto extends EmailOtpDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'password', description: 'password for the user' })
  newPassword: string;
}