import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsString, MinLength } from 'class-validator';
import { Repository } from 'typeorm';
import { Department } from '../database/entities/department.entity';
import { Employee } from '../database/entities/employee.entity';

export class DepartmentDto {
  @IsString() @MinLength(2) nameAr: string;
  @IsString() @MinLength(2) nameEn: string;
}

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department) private repo: Repository<Department>,
    @InjectRepository(Employee) private employees: Repository<Employee>,
  ) {}

  async findAll() {
    const rows = await this.repo.createQueryBuilder('d')
      .leftJoin('d.employees', 'e')
      .select(['d.id AS id', 'd.nameAr AS "nameAr"', 'd.nameEn AS "nameEn"'])
      .addSelect('COUNT(e.id)', 'employeesCount')
      .groupBy('d.id').orderBy('d.id', 'ASC').getRawMany();
    return rows.map((r) => ({ ...r, id: Number(r.id), employeesCount: Number(r.employeesCount) }));
  }

  async findOne(id: number) {
    const d = await this.repo.findOneBy({ id });
    if (!d) throw new NotFoundException('Department not found');
    return d;
  }

  create(dto: DepartmentDto) { return this.repo.save(this.repo.create(dto)); }

  async update(id: number, dto: Partial<DepartmentDto>) {
    const d = await this.findOne(id);
    return this.repo.save(Object.assign(d, dto));
  }

  async remove(id: number) {
    await this.findOne(id);
    if (await this.employees.countBy({ deptId: id })) throw new ConflictException('Cannot delete a department that has employees');
    await this.repo.delete(id);
  }
}
