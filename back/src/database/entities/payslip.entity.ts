import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { numeric } from '../../common/numeric.transformer';
import { Employee } from './employee.entity';

const money = { type: 'numeric' as const, precision: 10, scale: 2, transformer: numeric };

@Entity('payslips')
@Unique(['employeeId', 'month', 'year'])
@Index(['year', 'month'])
export class Payslip {
  @PrimaryGeneratedColumn() id: number;
  @Column() employeeId: number;
  @ManyToOne(() => Employee, (e) => e.payslips, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'employeeId' }) employee: Employee;
  @Column({ type: 'int' }) month: number;
  @Column({ type: 'int' }) year: number;
  @Column(money) baseSalary: number;
  @Column({ ...money, default: 0 }) allowances: number;
  @Column({ ...money, default: 0 }) socialSecurity: number;
  @Column({ ...money, default: 0 }) leaveDeduction: number;
  @Column({ ...money, default: 0 }) otherDeductions: number;
  @Column(money) netSalary: number;
  @CreateDateColumn() createdAt: Date;
}
