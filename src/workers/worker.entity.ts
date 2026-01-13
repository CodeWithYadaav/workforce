import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Company } from '../companies/company.entity';
import { Attendance } from '../attendance/attendance.entity';
import { Advance } from '../advances/advance.entity';

@Entity()
export class Worker {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true, name: 'phone_number' })
  phoneNumber: string;

  @Column({ name: 'company_id' })
  companyId: string;

  @ManyToOne(() => Company, (company) => company.workers)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'monthly_wage' })
  monthlyWage: number;

  @Column({ name: 'join_date', type: 'date' })
  joinDate: Date;

  @Column({ default: 'Labour' })
  role: string; // Labour, Munshi

  @Column({ default: 'active' })
  status: string; // active, inactive

  @Column({ type: 'jsonb', nullable: true, name: 'bank_details' })
  bankDetails: {
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  };

  @Column({ nullable: true, name: 'upi_id' })
  upiId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Attendance, (attendance) => attendance.worker)
  attendance: Attendance[];

  @OneToMany(() => Advance, (advance) => advance.worker)
  advances: Advance[];
}

