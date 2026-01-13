import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Company } from '../companies/company.entity';

@Entity()
export class Loan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'company_id' })
  companyId: string;

  @ManyToOne(() => Company, (company) => company.loans)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ nullable: true, type: 'text' })
  purpose: string;

  @Column({ type: 'date', name: 'loan_date' })
  loanDate: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0, name: 'interest_rate' })
  interestRate: number;

  @Column({ type: 'int', default: 12 })
  tenure: number; // months

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'emi_amount' })
  emiAmount: number;

  @Column({ type: 'int', default: 0, name: 'paid_installments' })
  paidInstallments: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'remaining_amount' })
  remainingAmount: number;

  @Column({ default: 'active' })
  status: string; // active, completed, cancelled

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

