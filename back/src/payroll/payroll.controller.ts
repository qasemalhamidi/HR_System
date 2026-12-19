import { Body, Controller, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/decorators';
import { Role } from '../common/enums';
import { PageQuery } from '../common/paging';
import { GeneratePayrollDto, PayrollQuery, UpdatePayslipDto } from './payroll.dto';
import { PayrollService } from './payroll.service';

@Controller('payroll')
export class PayrollController {
  constructor(private svc: PayrollService) {}

  @Get('my') my(@CurrentUser() u: AuthUser, @Query() q: PageQuery) { return this.svc.my(u.employeeId, q); }

  @Roles(Role.HR) @Post('generate') @HttpCode(200) generate(@Body() dto: GeneratePayrollDto) { return this.svc.generate(dto); }
  @Roles(Role.HR) @Get() list(@Query() q: PayrollQuery) { return this.svc.list(q); }
  @Roles(Role.HR) @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePayslipDto) { return this.svc.update(id, dto); }
}
