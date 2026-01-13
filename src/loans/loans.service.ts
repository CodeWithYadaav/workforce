import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Loan } from './loan.entity';
import { CreateLoanDto } from './dto/create-loan.dto';
import { UpdateLoanDto } from './dto/update-loan.dto';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan)
    private loansRepository: Repository<Loan>,
  ) {}

  async getAllLoans(companyId?: string): Promise<Loan[]> {
    const query = this.loansRepository.createQueryBuilder('loan');

    if (companyId) {
      query.where('loan.companyId = :companyId', { companyId });
    }

    return await query.orderBy('loan.createdAt', 'DESC').getMany();
  }

  async getLoanById(id: string): Promise<Loan> {
    const loan = await this.loansRepository.findOne({
      where: { id },
      relations: ['company'],
    });

    if (!loan) {
      throw new NotFoundException(`Loan with ID ${id} not found`);
    }

    return loan;
  }

  async createLoan(createLoanDto: CreateLoanDto): Promise<Loan> {
    // Calculate EMI if not provided
    let emiAmount = createLoanDto.emiAmount;
    if (!emiAmount && createLoanDto.interestRate && createLoanDto.tenure) {
      const principal = createLoanDto.amount;
      const rate = createLoanDto.interestRate / 100 / 12; // Monthly rate
      const tenure = createLoanDto.tenure;
      emiAmount =
        (principal * rate * Math.pow(1 + rate, tenure)) /
        (Math.pow(1 + rate, tenure) - 1);
    }

    const loan = this.loansRepository.create({
      ...createLoanDto,
      loanDate: createLoanDto.loanDate ? new Date(createLoanDto.loanDate) : new Date(),
      interestRate: createLoanDto.interestRate || 0,
      tenure: createLoanDto.tenure || 12,
      emiAmount: emiAmount || createLoanDto.amount / (createLoanDto.tenure || 12),
      paidInstallments: createLoanDto.paidInstallments || 0,
      remainingAmount: createLoanDto.remainingAmount || createLoanDto.amount,
      status: createLoanDto.status || 'active',
    });

    return await this.loansRepository.save(loan);
  }

  async updateLoan(id: string, updateLoanDto: UpdateLoanDto): Promise<Loan> {
    const loan = await this.getLoanById(id);
    Object.assign(loan, updateLoanDto);
    return await this.loansRepository.save(loan);
  }

  async deleteLoan(id: string): Promise<void> {
    const loan = await this.getLoanById(id);
    await this.loansRepository.remove(loan);
  }
}

