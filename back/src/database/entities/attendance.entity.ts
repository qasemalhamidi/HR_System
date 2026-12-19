import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { AttendanceStatus } from '../../common/enums';
import { Employee } from './employee.entity';

@Entity('attendance')
@Unique(['employeeId', 'date'])
export class Attendance {
  @PrimaryGeneratedColumn() id: number;
  @Column() employeeId: number;
  @ManyToOne(() => Employee, (e) => e.attendances, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'employeeId' }) employee: Employee;
  @Index() @Column({ type: 'date' }) date: string;
  @Column({ type: 'timestamptz', nullable: true }) checkIn: Date | null;
  @Column({ type: 'timestamptz', nullable: true }) checkOut: Date | null;
  @Column({ type: 'enum', enum: AttendanceStatus, default: AttendanceStatus.Present }) status: AttendanceStatus;
}
