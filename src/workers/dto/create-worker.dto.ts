import {
  IsString,
  IsNumber,
  IsOptional,
  IsNotEmpty,
  IsObject,
  Min,
  IsUUID,
} from 'class-validator';

export class CreateWorkerDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsUUID()
  @IsNotEmpty()
  companyId: string;

  @IsNumber()
  @Min(0)
  monthlyWage: number;

  @IsString()
  @IsNotEmpty()
  joinDate: string; // Format: YYYY-MM-DD

  @IsString()
  @IsOptional()
  role?: string; // Labour, Munshi

  @IsString()
  @IsOptional()
  status?: string; // active, inactive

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

