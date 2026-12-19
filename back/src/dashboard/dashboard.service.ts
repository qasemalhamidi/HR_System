import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser } from '../auth/auth.types';
import { AttendanceStatus, EmployeeStatus, LeaveStatus, Role } from '../common/enums';
import { isWorkDay, nowInTz } from '../common/dates';
import { Attendance } from '../database/entities/attendance.entity';
import { Department } from '../database/entities/department.entity';
import { Employee } from '../database/entities/employee.entity';
import { Leave } from '../database/entities/leave.entity';
import { Payslip } from '../database/entities/payslip.entity';
import { LeavesService } from '../leaves/leaves.service';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Employee) private employees: Repository<Employee>,
    @InjectRepository(Department) private departments: Repository<Department>,
    @InjectRepository(Attendance) private attendance: Repository<Attendance>,
    @InjectRepository(Leave) private leaves: Repository<Leave>,
    @InjectRepository(Payslip) private payslips: Repository<Payslip>,
    private leavesSvc: LeavesService,
  ) {}

  get(user: AuthUser) {
    return user.role === Role.HR ? this.hr() : this.employee(user.employeeId);
  }

  private async hr() {
    const t = nowInTz();
    const [active, inactive, departments, pendingLeaves] = await Promise.all([
      this.employees.countBy({ status: EmployeeStatus.Active }),
      this.employees.countBy({ status: EmployeeStatus.Inactive }),
      this.departments.count(),
      this.leaves.countBy({ status: LeaveStatus.Pending }),
    ]);

    const workDay = isWorkDay(t.date);
    const present = await this.attendance.countBy({ date: t.date, status: AttendanceStatus.Present });
    const late = await this.attendance.countBy({ date: t.date, status: AttendanceStatus.Late });
    const onLeave = await this.leaves.createQueryBuilder('l').innerJoin('l.employee', 'e', 'e.status = :a', { a: EmployeeStatus.Active })
      .where('l.status = :st AND l.startDate <= :d AND l.endDate >= :d', { st: LeaveStatus.Approved, d: t.date })
      .select('COUNT(DISTINCT l.employeeId)', 'c').getRawOne();
    const onLeaveCount = Number(onLeave.c);
    const absent = workDay ? Math.max(0, active - present - late - onLeaveCount) : 0;

    const byDepartment = await this.departments.createQueryBuilder('d')
      .leftJoin('d.employees', 'e', 'e.status = :a', { a: EmployeeStatus.Active })
      .select(['d.id AS id', 'd.nameAr AS "nameAr"', 'd.nameEn AS "nameEn"']).addSelect('COUNT(e.id)', 'count')
      .groupBy('d.id').orderBy('d.id').getRawMany();

    const last = await this.payslips.createQueryBuilder('p')
      .select(['p.year AS year', 'p.month AS month']).addSelect('SUM(p.netSalary)', 'totalNet').addSelect('COUNT(*)', 'count')
      .groupBy('p.year').addGroupBy('p.month').orderBy('p.year', 'DESC').addOrderBy('p.month', 'DESC').limit(1).getRawOne();

    const pendingList = await this.leaves.find({ where: { status: LeaveStatus.Pending }, relations: { employee: true }, order: { createdAt: 'ASC' }, take: 5 });

    return {
      role: Role.HR,
      date: t.date, isWorkDay: workDay,
      employees: { total: active + inactive, active, inactive },
      departments,
      today: { present, late, onLeave: onLeaveCount, absent },
      pendingLeaves,
      byDepartment: byDepartment.map((d) => ({ ...d, id: Number(d.id), count: Number(d.count) })),
      payroll: last ? { year: Number(last.year), month: Number(last.month), totalNet: Number(last.totalNet), count: Number(last.count) } : null,
      pendingRequests: pendingList.map((l) => ({
        id: l.id, type: l.type, startDate: l.startDate, endDate: l.endDate, days: l.days,
        employee: { id: l.employee.id, fNameAr: l.employee.fNameAr, lNameAr: l.employee.lNameAr, fNameEn: l.employee.fNameEn, lNameEn: l.employee.lNameEn },
      })),
    };
  }

  private async employee(employeeId: number) {
    const t = nowInTz();
    const [record, balance, pending, latestPayslip] = await Promise.all([
      this.attendance.findOneBy({ employeeId, date: t.date }),
      this.leavesSvc.balance(employeeId),
      this.leaves.countBy({ employeeId, status: LeaveStatus.Pending }),
      this.payslips.findOne({ where: { employeeId }, order: { year: 'DESC', month: 'DESC' } }),
    ]);
    return { role: Role.Employee, date: t.date, isWorkDay: isWorkDay(t.date), today: record, leaveBalance: balance, pendingLeaves: pending, latestPayslip };
  }
}
