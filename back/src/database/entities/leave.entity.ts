import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { LeaveStatus, LeaveType } from '../../common/enums';
import { Employee } from './employee.entity';

@Entity('leaves')
export class Leave {
  @PrimaryGeneratedColumn() id: number;
  @Index() @Column() employeeId: number;
  @ManyToOne(() => Employee, (e) => e.leaves, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'employeeId' }) employee: Employee;
  @Column({ type: 'enum', enum: LeaveType }) type: LeaveType;
  @Column({ type: 'date' }) startDate: string;
  @Column({ type: 'date' }) endDate: string;
  @Column({ type: 'int' }) days: number;
  @Column({ type: 'text', nullable: true }) reason: string | null;
  @Index() @Column({ type: 'enum', enum: LeaveStatus, default: LeaveStatus.Pending }) status: LeaveStatus;
  @Column({ type: 'text', nullable: true }) reviewNote: string | null;
  @Column({ type: 'timestamptz', nullable: true }) reviewedAt: Date | null;
  @CreateDateColumn() createdAt: Date;
}
