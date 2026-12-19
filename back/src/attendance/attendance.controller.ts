import { Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/decorators';
import { Role } from '../common/enums';
import { AttendanceQuery, MonthQuery } from './attendance.dto';
import { AttendanceService } from './attendance.service';

@Controller('attendance')
export class AttendanceController {
  constructor(private svc: AttendanceService) {}

  @Post('check-in') @HttpCode(200) checkIn(@CurrentUser() u: AuthUser) { return this.svc.checkIn(u.employeeId); }
  @Post('check-out') @HttpCode(200) checkOut(@CurrentUser() u: AuthUser) { return this.svc.checkOut(u.employeeId); }
  @Get('today') today(@CurrentUser() u: AuthUser) { return this.svc.today(u.employeeId); }
  @Get('my') my(@CurrentUser() u: AuthUser, @Query() q: MonthQuery) { return this.svc.myHistory(u.employeeId, q); }

  @Roles(Role.HR) @Get() list(@Query() q: AttendanceQuery) { return this.svc.list(q); }
}
