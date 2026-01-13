import {
  IsString,
  IsNumber,
  IsNotEmpty,
  IsUUID,
  IsDateString,
  IsOptional,
  IsArray,
  Min,
} from 'class-validator';

export class CreateExpenseDto {
  @IsUUID()
  @IsNotEmpty()
  companyId: string;

  @IsDateString()
  @IsOptional()
  date?: string; // Format: YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  category: string; // grocery, transport, misc

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsOptional()
  items?: Array<{
    name: string;
    quantity: string;
    price: number;
  }>;
}

