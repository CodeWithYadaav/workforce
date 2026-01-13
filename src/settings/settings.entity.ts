import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  Unique,
} from 'typeorm';
import { User } from '../auth/user.entity';

@Entity()
@Unique(['userId'])
export class Settings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 500, name: 'default_daily_wage' })
  defaultDailyWage: number;

  @Column({ type: 'int', default: 30, name: 'working_days_per_month' })
  workingDaysPerMonth: number;

  @Column({ default: 'INR' })
  currency: string;

  @Column({ default: 'DD-MM-YYYY', name: 'date_format' })
  dateFormat: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

