import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Employee } from './employee.entity';

@Entity('departments')
export class Department {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) nameAr: string;
  @Column({ unique: true }) nameEn: string;
  @OneToMany(() => Employee, (e) => e.department) employees: Employee[];
}
