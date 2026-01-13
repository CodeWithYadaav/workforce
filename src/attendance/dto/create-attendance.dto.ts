import { IsString, IsNotEmpty, IsUUID, IsDateString } from 'class-validator';

export class CreateAttendanceDto {
  @IsUUID()
  @IsNotEmpty()
  workerId: string;

  @IsUUID()
  @IsNotEmpty()
  companyId: string;

  @IsDateString()
  @IsNotEmpty()
  date: string; // Format: YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  status: string; // present, absent, halfday, weekoff

  @IsString()
  @IsNotEmpty()
  markedBy?: string;
}

