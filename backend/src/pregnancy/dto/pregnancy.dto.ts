import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsISO8601, IsNotEmpty, IsOptional, IsPositive, IsUUID, registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ async: false })
export class AtLeastOneAttributeConstraint implements ValidatorConstraintInterface {
  validate(_: any, args: ValidationArguments) {
    const obj = args.object as PregnancyDurationDto;
    return obj.noWeeks !== undefined || obj.noDays !== undefined;
  }

  defaultMessage(_: ValidationArguments) {
    return 'Either noWeeks or noDays must be provided';
  }
}

export function AtLeastOneAttributeProvided(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: AtLeastOneAttributeConstraint,
    });
  };
}

export class PregnancyDurationDto {

  @ApiPropertyOptional({ example: 20, description: 'Number of weeks in the pregnancy duration' })
  @IsInt()
  @IsOptional()
  @IsPositive()
  noWeeks?: number;

  @ApiPropertyOptional({ example: 3, description: 'Number of days in the pregnancy duration' })
  @IsInt()
  @IsOptional()
  @IsPositive()
  noDays?: number;

  @AtLeastOneAttributeProvided()
  dummy: string;
}

export class CreatePregnancyDto {

  @ApiProperty({ example: '2023-10-01T12:00:00Z', description: 'Date of the last menstrual period (LNMP) in ISO 8601 format' })
  @Transform(({ value }) => {
    const date = new Date(value);
    // Set time to 00:00:00 UTC
    date.setUTCHours(0, 0, 0, 0);
    return date.toISOString(); // Returns in "YYYY-MM-DDT00:00:00.000Z"
  })
  @IsISO8601()
  @IsNotEmpty()
  lnmpDate: string;

  @ApiPropertyOptional({ example: '2024-07-01T12:00:00Z', description: 'Estimated due date (EDD) in ISO 8601 format' })
  @Transform(({ value }) => {
    const date = new Date(value);
    // Set time to 00:00:00 UTC
    date.setUTCHours(0, 0, 0, 0);
    return date.toISOString(); // Returns in "YYYY-MM-DDT00:00:00.000Z"
  })
  @IsISO8601()
  @IsOptional()
  edd: string;

  @ApiPropertyOptional({ example: '2024-06-15T12:00:00Z', description: 'Override date for ultrasound in ISO 8601 format' })
  @IsOptional()
  @IsDateString()
  ultrasoundOverride?: string;
}

export class UpdatePregnancyDto {
  @ApiPropertyOptional({ example: '2023-10-01T12:00:00Z', description: 'Date of the last menstrual period (LNMP) in ISO 8601 format' })
  @IsOptional()
  @IsDateString()
  lnmpDate: string;

  @ApiPropertyOptional({ example: '2024-07-01T12:00:00Z', description: 'Estimated due date (EDD) in ISO 8601 format' })
  @IsOptional()
  @IsDateString()
  edd?: string;

  @ApiPropertyOptional({ example: '2024-06-15T12:00:00Z', description: 'Override date for ultrasound in ISO 8601 format' })
  @IsOptional()
  @IsDateString()
  ultrasoundOverride?: string;
}
