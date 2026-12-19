import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from '../../common/enums';
import { Employee } from './employee.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) email: string;
  @Column({ select: false }) passwordHash: string;
  @Column({ type: 'enum', enum: Role, default: Role.Employee }) role: Role;
  @Column({ unique: true }) employeeId: number;
  @OneToOne(() => Employee, (e) => e.user, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'employeeId' }) employee: Employee;
  @CreateDateColumn() createdAt: Date;
}
