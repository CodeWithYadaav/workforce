import { IsString, IsNumber, IsOptional, IsObject, Min, IsUUID } from 'class-validator';

export class UpdateWorkerDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsUUID()
  @IsOptional()
  companyId?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  monthlyWage?: number;

  @IsString()
  @IsOptional()
  joinDate?: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsObject()
  @IsOptional()
  bankDetails?: {
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  };

  @IsString()
  @IsOptional()
  upiId?: string;
}

