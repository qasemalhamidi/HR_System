import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AttendanceStatus, EmployeeStatus, LeaveStatus } from '../common/enums';
import { isWorkDay, monthRange, nowInTz } from '../common/dates';
import { paged } from '../common/paging';
import { Attendance } from '../database/entities/attendance.entity';
import { Employee } from '../database/entities/employee.entity';
import { Leave } from '../database/entities/leave.entity';
import { AttendanceQuery, MonthQuery } from './attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance) private repo: Repository<Attendance>,
    @InjectRepository(Employee) private employees: Repository<Employee>,
    @InjectRepository(Leave) private leaves: Repository<Leave>,
    private cfg: ConfigService,
  ) {}

  /** Minutes after midnight past which a check-in counts as late (work start + grace). */
  private lateAfterMinutes(): number {
    const [h, m] = this.cfg.get<string>('WORK_START', '09:00').split(':').map(Number);
    return h * 60 + m + Number(this.cfg.get('LATE_GRACE_MIN', 15));
  }

  private onApprovedLeave(employeeId: number, date: string) {
    return this.leaves.createQueryBuilder('l')
      .where('l.employeeId = :employeeId AND l.status = :st', { employeeId, st: LeaveStatus.Approved })
      .andWhere('l.startDate <= :date AND l.endDate >= :date', { date }).getExists();
  }

  async checkIn(employeeId: number) {
    const t = nowInTz();
    if (!isWorkDay(t.date)) throw new BadRequestException('Today is a weekend');
    if (await this.repo.existsBy({ employeeId, date: t.date })) throw new ConflictException('You have already checked in today');
    if (await this.onApprovedLeave(employeeId, t.date)) throw new BadRequestException('You are on approved leave today');
    const status = t.minutes > this.lateAfterMinutes() ? AttendanceStatus.Late : AttendanceStatus.Present;
    return this.repo.save(this.repo.create({ employeeId, date: t.date, checkIn: new Date(), checkOut: null, status }));
  }

  async checkOut(employeeId: number) {
    const t = nowInTz();
    const rec = await this.repo.findOneBy({ employeeId, date: t.date });
    if (!rec) throw new BadRequestException('You have not checked in today');
    if (rec.checkOut) throw new ConflictException('You have already checked out today');
    rec.checkOut = new Date();
    return this.repo.save(rec);
  }

  async today(employeeId: number) {
    const { date } = nowInTz();
    return { date, isWorkDay: isWorkDay(date), record: await this.repo.findOneBy({ employeeId, date }) };
  }

  async myHistory(employeeId: number, q: MonthQuery) {
    const now = nowInTz();
    const { start, end } = monthRange(q.year ?? now.year, q.month ?? now.month);
    const items = await this.repo.createQueryBuilder('a')
      .where('a.employeeId = :employeeId AND a.date BETWEEN :start AND :end', { employeeId, start, end })
      .orderBy('a.date', 'DESC').getMany();
    return {
      items,
      summary: {
        present: items.filter((i) => i.status === AttendanceStatus.Present).length,
        late: items.filter((i) => i.status === AttendanceStatus.Late).length,
      },
    };
  }

  /** HR: one row per active employee for a day, with absent / on-leave / weekend derived. */
  async list(q: AttendanceQuery) {
    const now = nowInTz();
    const date = q.date ?? now.date;
    const qb = this.employees.createQueryBuilder('e')
      .leftJoinAndSelect('e.department', 'd')
      .where('e.status = :active', { active: EmployeeStatus.Active });
    if (q.deptId) qb.andWhere('e.deptId = :deptId', { deptId: q.deptId });
    if (q.search?.trim()) {
      qb.andWhere(`(e.fNameAr || ' ' || e.lNameAr ILIKE :s OR e.fNameEn || ' ' || e.lNameEn ILIKE :s OR e.empNumber ILIKE :s)`, { s: `%${q.search.trim()}%` });
    }
    qb.orderBy('e.id', 'ASC').skip((q.page - 1) * q.pageSize).take(q.pageSize);
    const [emps, total] = await qb.getManyAndCount();
    const ids = emps.map((e) => e.id);

    const records = ids.length ? await this.repo.find({ where: { employeeId: In(ids), date } }) : [];
    const leaves = ids.length
      ? await this.leaves.createQueryBuilder('l')
          .where('l.employeeId IN (:...ids) AND l.status = :st', { ids, st: LeaveStatus.Approved })
          .andWhere('l.startDate <= :date AND l.endDate >= :date', { date }).getMany()
      : [];
    const rec = new Map(records.map((r) => [r.employeeId, r]));
    const onLeave = new Set(leaves.map((l) => l.employeeId));

    const items = emps.map((e) => {
      const r = rec.get(e.id);
      let status: string;
      if (r) status = r.status;
      else if (onLeave.has(e.id)) status = 'OnLeave';
      else if (!isWorkDay(date)) status = 'Weekend';
      else if (date > now.date) status = 'Upcoming';
      else status = 'Absent';
      return {
        employeeId: e.id, empNumber: e.empNumber,
        fNameAr: e.fNameAr, lNameAr: e.lNameAr, fNameEn: e.fNameEn, lNameEn: e.lNameEn,
        department: { id: e.department.id, nameAr: e.department.nameAr, nameEn: e.department.nameEn },
        date, checkIn: r?.checkIn ?? null, checkOut: r?.checkOut ?? null, status,
      };
    });
    return paged(items, total, q);
  }
}
