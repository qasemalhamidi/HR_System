import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmployeeStatus, LeaveStatus, LeaveType, SOCIAL_SECURITY_RATE } from '../common/enums';
import { countWorkDays, maxDate, minDate, monthRange, nowInTz, round2 } from '../common/dates';
import { PageQuery, paged } from '../common/paging';
import { Employee } from '../database/entities/employee.entity';
import { Leave } from '../database/entities/leave.entity';
import { Payslip } from '../database/entities/payslip.entity';
import { GeneratePayrollDto, PayrollQuery, UpdatePayslipDto } from './payroll.dto';

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(Payslip) private repo: Repository<Payslip>,
    @InjectRepository(Employee) private employees: Repository<Employee>,
    @InjectRepository(Leave) private leaves: Repository<Leave>,
  ) {}

  private net(p: Pick<Payslip, 'baseSalary' | 'allowances' | 'socialSecurity' | 'leaveDeduction' | 'otherDeductions'>) {
    return Math.max(0, round2(p.baseSalary + p.allowances - p.socialSecurity - p.leaveDeduction - p.otherDeductions));
  }

  private toDto(p: Payslip) {
    const { employee, ...rest } = p as any;
    return {
      ...rest,
      employee: employee && {
        id: employee.id, empNumber: employee.empNumber,
        fNameAr: employee.fNameAr, lNameAr: employee.lNameAr, fNameEn: employee.fNameEn, lNameEn: employee.lNameEn,
      },
    };
  }

  /**
   * Creates payslips for every active employee for the month (idempotent: existing ones are kept).
   * net = base + allowances − social security (7.5%) − unpaid-leave deduction − other deductions
   */
  async generate({ month, year }: GeneratePayrollDto) {
    const now = nowInTz();
    if (year > now.year || (year === now.year && month > now.month)) throw new BadRequestException('Cannot generate payroll for a future month');

    const { start, end } = monthRange(year, month);
    const monthWorkDays = countWorkDays(start, end);
    const emps = await this.employees.createQueryBuilder('e')
      .where('e.status = :s AND e.hireDate <= :end', { s: EmployeeStatus.Active, end }).getMany();
    const existing = new Set((await this.repo.findBy({ month, year })).map((p) => p.employeeId));

    const unpaid = await this.leaves.createQueryBuilder('l')
      .where('l.type = :t AND l.status = :st', { t: LeaveType.Unpaid, st: LeaveStatus.Approved })
      .andWhere('l.startDate <= :end AND l.endDate >= :start', { start, end }).getMany();
    const unpaidDays = new Map<number, number>();
    for (const l of unpaid) {
      const d = countWorkDays(maxDate(l.startDate, start), minDate(l.endDate, end));
      unpaidDays.set(l.employeeId, (unpaidDays.get(l.employeeId) ?? 0) + d);
    }

    const rows = emps.filter((e) => !existing.has(e.id)).map((e) => {
      const base: Pick<Payslip, 'baseSalary' | 'allowances' | 'socialSecurity' | 'leaveDeduction' | 'otherDeductions'> = {
        baseSalary: e.salary, allowances: 0, otherDeductions: 0,
        socialSecurity: round2(e.salary * SOCIAL_SECURITY_RATE),
        leaveDeduction: monthWorkDays ? round2((e.salary / monthWorkDays) * (unpaidDays.get(e.id) ?? 0)) : 0,
      };
      return this.repo.create({ employeeId: e.id, month, year, ...base, netSalary: this.net(base) });
    });
    if (rows.length) await this.repo.insert(rows);
    return { month, year, created: rows.length, skipped: existing.size };
  }

  async list(q: PayrollQuery) {
    const qb = this.repo.createQueryBuilder('p').leftJoinAndSelect('p.employee', 'e')
      .where('p.month = :m AND p.year = :y', { m: q.month, y: q.year });
    if (q.search?.trim()) {
      qb.andWhere(`(e.fNameAr || ' ' || e.lNameAr ILIKE :s OR e.fNameEn || ' ' || e.lNameEn ILIKE :s OR e.empNumber ILIKE :s)`, { s: `%${q.search.trim()}%` });
    }
    const totals = await qb.clone().select('COALESCE(SUM(p.netSalary), 0)', 'net').getRawOne();
    qb.orderBy('e.id', 'ASC').skip((q.page - 1) * q.pageSize).take(q.pageSize);
    const [rows, total] = await qb.getManyAndCount();
    return { ...paged(rows.map((r) => this.toDto(r)), total, q), totalNet: Number(totals.net) };
  }

  async update(id: number, dto: UpdatePayslipDto) {
    const p = await this.repo.findOne({ where: { id }, relations: { employee: true } });
    if (!p) throw new NotFoundException('Payslip not found');
    if (dto.allowances !== undefined) p.allowances = dto.allowances;
    if (dto.otherDeductions !== undefined) p.otherDeductions = dto.otherDeductions;
    p.netSalary = this.net(p);
    return this.toDto(await this.repo.save(p));
  }

  async my(employeeId: number, q: PageQuery) {
    const [rows, total] = await this.repo.findAndCount({
      where: { employeeId }, order: { year: 'DESC', month: 'DESC' },
      skip: (q.page - 1) * q.pageSize, take: q.pageSize,
    });
    return paged(rows, total, q);
  }
}
