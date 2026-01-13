import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateLoanDto {
  @IsNumber()
  @IsOptional()
  @Min(0)
  paidInstallments?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  remainingAmount?: number;

  @IsString()
  @IsOptional()
  status?: string; // active, completed, cancelled
}

