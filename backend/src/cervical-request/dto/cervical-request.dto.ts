import { ApiProperty } from "@nestjs/swagger";
import { CervicalRequestStatus } from "@prisma/client";
import { IsEnum, IsNotEmpty } from "class-validator";

export class CervicalRequestStatusDto {

  @ApiProperty({
    example: CervicalRequestStatus.ACCEPTED,
    enum: CervicalRequestStatus,
    description: 'Status of the cervical request',
  })
  @IsEnum(CervicalRequestStatus)
  @IsNotEmpty()
  status: string;
}