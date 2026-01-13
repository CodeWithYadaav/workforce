import { Tasks } from 'src/tasks/tasks.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true, name: 'father_name' })
  fatherName: string;

  @Column({ nullable: true, name: 'mobile_number' })
  mobileNumber: string;

  @OneToMany((_type) => Tasks, (task) => task.user, { eager: true })
  tasks: Tasks[];
}
