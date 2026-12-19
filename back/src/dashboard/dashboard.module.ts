import { Controller, Get, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser } from '../auth/decorators';
import { Attendance } from '../database/entities/attendance.entity';
import { Department } from '../database/entities/department.entity';
import { Employee } from '../database/entities/employee.entity';
import { Leave } from '../database/entities/leave.entity';
import { Payslip } from '../database/entities/payslip.entity';
import { LeavesModule } from '../leaves/leaves.module';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private svc: DashboardService) {}
  @Get() get(@CurrentUser() u: AuthUser) { return this.svc.get(u); }
}

@Module({
  imports: [TypeOrmModule.forFeature([Employee, Department, Attendance, Leave, Payslip]), LeavesModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
