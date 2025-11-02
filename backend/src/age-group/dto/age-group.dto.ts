import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsOptional, IsString, registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { ValidateIf } from "class-validator";
import Api from "twilio/lib/rest/Api";


@ValidatorConstraint({ async: false })
export class AtLeastOneAgeConstraint implements ValidatorConstraintInterface {
    validate(_: any, args: ValidationArguments) {
        const obj = args.object as CreateAgeGroupDto;
        return obj.minAge !== undefined || obj.maxAge !== undefined;
    }

    defaultMessage(_: ValidationArguments) {
        return 'Either minAge or maxAge must be provided';
    }
}

export function AtLeastOneAgeProvided(validationOptions?: ValidationOptions) {
    return function (object: Object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName,
            options: validationOptions,
            validator: AtLeastOneAgeConstraint,
        });
    };
}

export class CreateAgeGroupDto {

    @ApiProperty({ example: '18-20', description: 'Name of the age group' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiPropertyOptional({ example: 18, description: 'Minimum age of the age group', required: false })
    @IsInt()
    @IsOptional()
    minAge: number;

    @ApiPropertyOptional({ example: 20, description: 'Maximum age of the age group', required: false })
    @IsInt()
    @IsOptional()
    maxAge: number;

    @AtLeastOneAgeProvided()
    dummy: string;
}

export class UpdateAgeGroupDto {

    @ApiPropertyOptional({ example: '18-21', description: 'Name of the age group', required: false })
    @IsString()
    @IsOptional()
    name?: string;

    @ApiPropertyOptional({ example: 18, description: 'Minimum age of the age group', required: false })
    @IsInt()
    @IsOptional()
    minAge?: number;

    @ApiPropertyOptional({ example: 21, description: 'Maximum age of the age group', required: false })
    @IsInt()
    @IsOptional()
    maxAge?: number;
}