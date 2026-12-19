import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from '../database/entities/employee.entity';
import { Leave } from '../database/entities/leave.entity';
import { Payslip } from '../database/entities/payslip.entity';
import { PayrollController } from './payroll.controller';
import { PayrollService } from './payroll.service';

@Module({
  imports: [TypeOrmModule.forFeature([Payslip, Employee, Leave])],
  controllers: [PayrollController],
  providers: [PayrollService],
})
export class PayrollModule {}
