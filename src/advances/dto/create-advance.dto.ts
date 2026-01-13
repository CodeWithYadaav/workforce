import { IsString, IsNumber, IsNotEmpty, IsUUID, IsDateString, Min, IsOptional } from 'class-validator';

export class CreateAdvanceDto {
  @IsUUID()
  @IsNotEmpty()
  workerId: string;

  @IsUUID()
  @IsNotEmpty()
  companyId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsNotEmpty()
  reason: string;

  @IsDateString()
  @IsOptional()
  date?: string; // Format: YYYY-MM-DD

  @IsString()
  @IsOptional()
  status?: string; // pending, deducted, cancelled
}

