import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateSettingsDto {
  @IsNumber()
  @IsOptional()
  @Min(0)
  defaultDailyWage?: number;

  @IsNumber()
  @IsOptional()
  @Min(1)
  workingDaysPerMonth?: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsString()
  @IsOptional()
  dateFormat?: string;
}

