import { IsString, IsNumber, IsOptional, IsNotEmpty, Min } from 'class-validator';

export class CreateCompanyDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsNotEmpty()
  contractHolder: string;

  @IsString()
  @IsNotEmpty()
  startMonth: string; // Format: YYYY-MM

  @IsNumber()
  @Min(0)
  monthlyBudget: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  numberOfWorkers?: number;

  @IsString()
  @IsOptional()
  status?: string; // active, inactive
}

