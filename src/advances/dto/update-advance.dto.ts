import { IsString, IsOptional } from 'class-validator';

export class UpdateAdvanceDto {
  @IsString()
  @IsOptional()
  status?: string; // pending, deducted, cancelled

  @IsString()
  @IsOptional()
  deductedFrom?: string; // Format: YYYY-MM
}

