import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LoansService } from './loans.service';
import { CreateLoanDto } from './dto/create-loan.dto';
import { UpdateLoanDto } from './dto/update-loan.dto';
import { AuthGuard } from '@nestjs/passport';
import { Loan } from './loan.entity';

@Controller('loans')
@UseGuards(AuthGuard('jwt'))
export class LoansController {
  constructor(private loansService: LoansService) {}

  @Get()
  getAllLoans(@Query('companyId') companyId?: string): Promise<Loan[]> {
    return this.loansService.getAllLoans(companyId);
  }

  @Get('/:id')
  getLoanById(@Param('id') id: string): Promise<Loan> {
    return this.loansService.getLoanById(id);
  }

  @Post()
  createLoan(@Body() createLoanDto: CreateLoanDto): Promise<Loan> {
    return this.loansService.createLoan(createLoanDto);
  }

  @Patch('/:id')
  updateLoan(
    @Param('id') id: string,
    @Body() updateLoanDto: UpdateLoanDto,
  ): Promise<Loan> {
    return this.loansService.updateLoan(id, updateLoanDto);
  }

  @Delete('/:id')
  deleteLoan(@Param('id') id: string): Promise<void> {
    return this.loansService.deleteLoan(id);
  }
}

