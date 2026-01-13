import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Worker } from '../workers/worker.entity';
import { Company } from '../companies/company.entity';

@Entity()
@Unique(['workerId', 'date'])
export class Attendance {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'worker_id' })
  workerId: string;

  @ManyToOne(() => Worker, (worker) => worker.attendance)
  @JoinColumn({ name: 'worker_id' })
  worker: Worker;

  @Column({ name: 'company_id' })
  companyId: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ type: 'date' })
  date: Date;

  @Column()
  status: string; // present, absent, halfday, weekoff

  @Column({ nullable: true, name: 'marked_by' })
  markedBy: string;

  @CreateDateColumn({ name: 'marked_at' })
  markedAt: Date;
}

