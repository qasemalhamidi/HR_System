import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { DataSource, Repository } from 'typeorm';
import { AuthUser } from '../auth/auth.types';
import { EmployeeStatus, Role } from '../common/enums';
import { paged } from '../common/paging';
import { Department } from '../database/entities/department.entity';
import { Employee } from '../database/entities/employee.entity';
import { JobTitle } from '../database/entities/job-title.entity';
import { User } from '../database/entities/user.entity';
import { CreateEmployeeDto, EmployeeQuery, UpdateEmployeeDto } from './employees.dto';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee) private repo: Repository<Employee>,
    @InjectDataSource() private ds: DataSource,
  ) {}

  private toDto(e: Employee) {
    const { user, department, jobTitle, attendances, leaves, payslips, createdAt, ...rest } = e as any;
    return {
      ...rest,
      role: user?.role,
      department: department && { id: department.id, nameAr: department.nameAr, nameEn: department.nameEn },
      jobTitle: jobTitle && { id: jobTitle.id, nameAr: jobTitle.nameAr, nameEn: jobTitle.nameEn },
    };
  }

  private baseQuery() {
    return this.repo.createQueryBuilder('e')
      .leftJoinAndSelect('e.department', 'd')
      .leftJoinAndSelect('e.jobTitle', 'j')
      .leftJoinAndSelect('e.user', 'u');
  }

  async findAll(q: EmployeeQuery) {
    const qb = this.baseQuery();
    if (q.search?.trim()) {
      qb.andWhere(
        `(e.fNameAr || ' ' || e.lNameAr ILIKE :s OR e.fNameEn || ' ' || e.lNameEn ILIKE :s OR e.email ILIKE :s OR e.empNumber ILIKE :s)`,
        { s: `%${q.search.trim()}%` },
      );
    }
    if (q.deptId) qb.andWhere('e.deptId = :deptId', { deptId: q.deptId });
    if (q.status) qb.andWhere('e.status = :status', { status: q.status });
    qb.orderBy('e.id', 'ASC').skip((q.page - 1) * q.pageSize).take(q.pageSize);
    const [rows, total] = await qb.getManyAndCount();
    return paged(rows.map((r) => this.toDto(r)), total, q);
  }

  async findOne(id: number) {
    const e = await this.baseQuery().where('e.id = :id', { id }).getOne();
    if (!e) throw new NotFoundException('Employee not found');
    return this.toDto(e);
  }

  private async assertRefs(deptId?: number, jobTitleId?: number) {
    if (deptId !== undefined && !(await this.ds.getRepository(Department).existsBy({ id: deptId }))) throw new BadRequestException('Department does not exist');
    if (jobTitleId !== undefined && !(await this.ds.getRepository(JobTitle).existsBy({ id: jobTitleId }))) throw new BadRequestException('Job title does not exist');
  }

  private async nextEmpNumber(): Promise<string> {
    const row = await this.repo.createQueryBuilder('e')
      .select(`COALESCE(MAX(CAST(SUBSTRING(e.empNumber FROM '[0-9]+$') AS INTEGER)), 0)`, 'max').getRawOne();
    return `EMP-${String(Number(row.max) + 1).padStart(3, '0')}`;
  }

  async create(dto: CreateEmployeeDto) {
    await this.assertRefs(dto.deptId, dto.jobTitleId);
    const { password, role, ...data } = dto;
    const hash = await bcrypt.hash(password, 10);
    const id = await this.ds.transaction(async (m) => {
      const emp = await m.save(Employee, m.create(Employee, { ...data, empNumber: await this.nextEmpNumber() }));
      await m.save(User, m.create(User, { email: dto.email.toLowerCase(), passwordHash: hash, role: role ?? Role.Employee, employeeId: emp.id }));
      return emp.id;
    });
    return this.findOne(id);
  }

  async update(id: number, dto: UpdateEmployeeDto, me: AuthUser) {
    const current = await this.repo.findOne({ where: { id }, relations: { user: true } });
    if (!current) throw new NotFoundException('Employee not found');
    await this.assertRefs(dto.deptId, dto.jobTitleId);

    if (id === me.employeeId) {
      if (dto.role && dto.role !== Role.HR) throw new BadRequestException('You cannot remove your own HR role');
      if (dto.status === EmployeeStatus.Inactive) throw new BadRequestException('You cannot deactivate your own account');
    }

    const { password, role, ...data } = dto;
    await this.ds.transaction(async (m) => {
      if (Object.keys(data).length) await m.update(Employee, id, data);
      const userPatch: Partial<User> = {};
      if (dto.email) userPatch.email = dto.email.toLowerCase();
      if (role) userPatch.role = role;
      if (password) userPatch.passwordHash = await bcrypt.hash(password, 10);
      if (Object.keys(userPatch).length && current.user) await m.update(User, current.user.id, userPatch);
    });
    return this.findOne(id);
  }

  async remove(id: number, me: AuthUser) {
    if (id === me.employeeId) throw new BadRequestException('You cannot delete your own account');
    await this.findOne(id);
    try {
      await this.repo.delete(id); // user, attendance, leaves, payslips cascade
    } catch {
      throw new ConflictException('Employee cannot be deleted');
    }
  }
}
