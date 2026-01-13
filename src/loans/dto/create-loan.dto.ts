import {
  IsString,
  IsNumber,
  IsNotEmpty,
  IsUUID,
  IsDateString,
  IsOptional,
  Min,
} from 'class-validator';

export class CreateLoanDto {
  @IsUUID()
  @IsNotEmpty()
  companyId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsOptional()
  purpose?: string;

  @IsDateString()
  @IsOptional()
  loanDate?: string; // Format: YYYY-MM-DD

  @IsNumber()
  @IsOptional()
  @Min(0)
  interestRate?: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  tenure?: number; // months

  @IsNumber()
  @IsOptional()
  @Min(0)
  emiAmount?: number;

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

