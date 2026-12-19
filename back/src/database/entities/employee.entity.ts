import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { EmployeeStatus } from '../../common/enums';
import { numeric } from '../../common/numeric.transformer';
import { Department } from './department.entity';
import { JobTitle } from './job-title.entity';
import { User } from './user.entity';
import { Attendance } from './attendance.entity';
import { Leave } from './leave.entity';
import { Payslip } from './payslip.entity';

@Entity('employees')
export class Employee {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) empNumber: string;
  @Column() fNameAr: string;
  @Column() lNameAr: string;
  @Column() fNameEn: string;
  @Column() lNameEn: string;
  @Column({ unique: true }) email: string;
  @Column() phone: string;

  @Index() @Column() deptId: number;
  @ManyToOne(() => Department, (d) => d.employees, { nullable: false })
  @JoinColumn({ name: 'deptId' }) department: Department;

  @Column() jobTitleId: number;
  @ManyToOne(() => JobTitle, (j) => j.employees, { nullable: false })
  @JoinColumn({ name: 'jobTitleId' }) jobTitle: JobTitle;

  @Column({ type: 'date' }) hireDate: string;
  @Column({ type: 'numeric', precision: 10, scale: 2, transformer: numeric }) salary: number;
  @Index() @Column({ type: 'enum', enum: EmployeeStatus, default: EmployeeStatus.Active }) status: EmployeeStatus;
  @CreateDateColumn() createdAt: Date;

  @OneToOne(() => User, (u) => u.employee) user?: User;
  @OneToMany(() => Attendance, (a) => a.employee) attendances: Attendance[];
  @OneToMany(() => Leave, (l) => l.employee) leaves: Leave[];
  @OneToMany(() => Payslip, (p) => p.employee) payslips: Payslip[];
}
