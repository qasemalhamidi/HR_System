import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { AuthUser } from '../auth/auth.types';
import { ANNUAL_LEAVE_DAYS, LeaveStatus, LeaveType } from '../common/enums';
import { countWorkDays, nowInTz } from '../common/dates';
import { PageQuery, paged } from '../common/paging';
import { Leave } from '../database/entities/leave.entity';
import { CreateLeaveDto, LeaveQuery, ReviewLeaveDto } from './leaves.dto';

@Injectable()
export class LeavesService {
  constructor(@InjectRepository(Leave) private repo: Repository<Leave>) {}

  private toDto(l: Leave) {
    const { employee, ...rest } = l as any;
    return {
      ...rest,
      employee: employee && {
        id: employee.id, empNumber: employee.empNumber,
        fNameAr: employee.fNameAr, lNameAr: employee.lNameAr, fNameEn: employee.fNameEn, lNameEn: employee.lNameEn,
      },
    };
  }

  /** Annual-leave balance for a calendar year (21 working days by default). */
  async balance(employeeId: number, year = nowInTz().year) {
    const rows: { status: LeaveStatus; total: string }[] = await this.repo.createQueryBuilder('l')
      .select('l.status', 'status').addSelect('COALESCE(SUM(l.days), 0)', 'total')
      .where('l.employeeId = :employeeId AND l.type = :type', { employeeId, type: LeaveType.Annual })
      .andWhere('l.status IN (:...st)', { st: [LeaveStatus.Approved, LeaveStatus.Pending] })
      .andWhere('l.startDate BETWEEN :from AND :to', { from: `${year}-01-01`, to: `${year}-12-31` })
      .groupBy('l.status').getRawMany();
    const sum = (s: LeaveStatus) => Number(rows.find((r) => r.status === s)?.total ?? 0);
    const used = sum(LeaveStatus.Approved);
    const pending = sum(LeaveStatus.Pending);
    return { year, entitlement: ANNUAL_LEAVE_DAYS, used, pending, remaining: ANNUAL_LEAVE_DAYS - used - pending };
  }

  async create(employeeId: number, dto: CreateLeaveDto) {
    if (dto.endDate < dto.startDate) throw new BadRequestException('End date must be on or after start date');
    const days = countWorkDays(dto.startDate, dto.endDate);
    if (days === 0) throw new BadRequestException('The selected range contains no working days');

    const overlap = await this.repo.createQueryBuilder('l')
      .where('l.employeeId = :employeeId AND l.status IN (:...st)', { employeeId, st: [LeaveStatus.Pending, LeaveStatus.Approved] })
      .andWhere('l.startDate <= :end AND l.endDate >= :start', { start: dto.startDate, end: dto.endDate })
      .getExists();
    if (overlap) throw new ConflictException('You already have a leave request in this period');

    if (dto.type === LeaveType.Annual) {
      const year = Number(dto.startDate.slice(0, 4));
      if (dto.endDate.slice(0, 4) !== String(year)) throw new BadRequestException('Annual leave cannot span two calendar years; split the request');
      const b = await this.balance(employeeId, year);
      if (days > b.remaining) throw new BadRequestException(`Insufficient annual leave balance (remaining ${b.remaining} days)`);
    }
    const saved = await this.repo.save(this.repo.create({ ...dto, employeeId, days, reason: dto.reason ?? null }));
    return this.toDto(saved);
  }

  async my(employeeId: number, q: PageQuery) {
    const [rows, total] = await this.repo.findAndCount({
      where: { employeeId }, order: { startDate: 'DESC', id: 'DESC' },
      skip: (q.page - 1) * q.pageSize, take: q.pageSize,
    });
    return paged(rows.map((r) => this.toDto(r)), total, q);
  }

  async cancel(id: number, employeeId: number) {
    const l = await this.repo.findOneBy({ id });
    if (!l) throw new NotFoundException('Leave request not found');
    if (l.employeeId !== employeeId) throw new ForbiddenException();
    if (l.status !== LeaveStatus.Pending) throw new BadRequestException('Only pending requests can be cancelled');
    await this.repo.delete(id);
  }

  async findAll(q: LeaveQuery) {
    const qb = this.repo.createQueryBuilder('l').leftJoinAndSelect('l.employee', 'e');
    if (q.status) qb.andWhere('l.status = :status', { status: q.status });
    if (q.employeeId) qb.andWhere('l.employeeId = :eid', { eid: q.employeeId });
    qb.orderBy(`CASE WHEN l.status = 'Pending' THEN 0 ELSE 1 END`, 'ASC').addOrderBy('l.startDate', 'DESC').addOrderBy('l.id', 'DESC')
      .offset((q.page - 1) * q.pageSize).limit(q.pageSize); // many-to-one join only, so offset/limit is safe with a raw ORDER BY
    const [rows, total] = await qb.getManyAndCount();
    return paged(rows.map((r) => this.toDto(r)), total, q);
  }

  async review(id: number, dto: ReviewLeaveDto, reviewer: AuthUser) {
    const l = await this.repo.findOneBy({ id });
    if (!l) throw new NotFoundException('Leave request not found');
    if (l.employeeId === reviewer.employeeId) throw new ForbiddenException('You cannot review your own request');
    if (l.status !== LeaveStatus.Pending) throw new BadRequestException('This request has already been reviewed');

    if (dto.status === LeaveStatus.Approved && l.type === LeaveType.Annual) {
      const b = await this.balance(l.employeeId, Number(l.startDate.slice(0, 4)));
      if (b.used + l.days > b.entitlement) throw new BadRequestException('Employee has insufficient annual leave balance');
    }
    l.status = dto.status;
    l.reviewNote = dto.note ?? null;
    l.reviewedAt = new Date();
    return this.toDto(await this.repo.save(l));
  }
}
