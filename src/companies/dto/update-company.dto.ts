import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateCompanyDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  contractHolder?: string;

  @IsString()
  @IsOptional()
  startMonth?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  monthlyBudget?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  numberOfWorkers?: number;

  @IsString()
  @IsOptional()
  status?: string;
}

