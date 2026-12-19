import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Employee } from './employee.entity';

@Entity('job_titles')
export class JobTitle {
  @PrimaryGeneratedColumn() id: number;
  @Column({ unique: true }) nameAr: string;
  @Column({ unique: true }) nameEn: string;
  @OneToMany(() => Employee, (e) => e.jobTitle) employees: Employee[];
}
