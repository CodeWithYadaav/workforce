import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Worker } from '../workers/worker.entity';
import { Expense } from '../expenses/expense.entity';
import { Loan } from '../loans/loan.entity';

@Entity()
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  address: string;

  @Column({ name: 'contract_holder' })
  contractHolder: string;

  @Column({ name: 'start_month' })
  startMonth: string; // Format: YYYY-MM

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'monthly_budget' })
  monthlyBudget: number;

  @Column({ type: 'int', default: 0, name: 'number_of_workers' })
  numberOfWorkers: number;

  @Column({ default: 'active' })
  status: string; // active, inactive

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Worker, (worker) => worker.company)
  workers: Worker[];

  @OneToMany(() => Expense, (expense) => expense.company)
  expenses: Expense[];

  @OneToMany(() => Loan, (loan) => loan.company)
  loans: Loan[];
}

