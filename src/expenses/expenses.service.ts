import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './expense.entity';
import { CreateExpenseDto } from './dto/create-expense.dto';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private expensesRepository: Repository<Expense>,
  ) {}

  async getAllExpenses(companyId?: string, month?: string): Promise<Expense[]> {
    const query = this.expensesRepository.createQueryBuilder('expense');

    if (companyId) {
      query.where('expense.companyId = :companyId', { companyId });
    }

    if (month) {
      query.andWhere("TO_CHAR(expense.date, 'YYYY-MM') = :month", { month });
    }

    return await query.orderBy('expense.date', 'DESC').getMany();
  }

  async getExpenseById(id: string): Promise<Expense> {
    const expense = await this.expensesRepository.findOne({
      where: { id },
      relations: ['company'],
    });

    if (!expense) {
      throw new NotFoundException(`Expense with ID ${id} not found`);
    }

    return expense;
  }

  async createExpense(createExpenseDto: CreateExpenseDto): Promise<Expense> {
    const expense = this.expensesRepository.create({
      ...createExpenseDto,
      date: createExpenseDto.date ? new Date(createExpenseDto.date) : new Date(),
    });

    return await this.expensesRepository.save(expense);
  }

  async deleteExpense(id: string): Promise<void> {
    const expense = await this.getExpenseById(id);
    await this.expensesRepository.remove(expense);
  }
}

