import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Worker } from '../workers/worker.entity';
import { Company } from '../companies/company.entity';

@Entity()
export class Advance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'worker_id' })
  workerId: string;

  @ManyToOne(() => Worker, (worker) => worker.advances)
  @JoinColumn({ name: 'worker_id' })
  worker: Worker;

  @Column({ name: 'company_id' })
  companyId: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column()
  reason: string;

  @Column({ type: 'date' })
  date: Date;

  @Column({ default: 'pending' })
  status: string; // pending, deducted, cancelled

  @Column({ nullable: true, name: 'deducted_from' })
  deductedFrom: string; // Format: YYYY-MM

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

