import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/decorators';
import { Role } from '../common/enums';
import { CreateEmployeeDto, EmployeeQuery, UpdateEmployeeDto } from './employees.dto';
import { EmployeesService } from './employees.service';

@Controller('employees')
export class EmployeesController {
  constructor(private svc: EmployeesService) {}

  /** Any logged-in user: own profile. Declared before ':id' so it is not parsed as an id. */
  @Get('me') me(@CurrentUser() u: AuthUser) { return this.svc.findOne(u.employeeId); }

  @Roles(Role.HR) @Get() findAll(@Query() q: EmployeeQuery) { return this.svc.findAll(q); }
  @Roles(Role.HR) @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.svc.findOne(id); }
  @Roles(Role.HR) @Post() create(@Body() dto: CreateEmployeeDto) { return this.svc.create(dto); }
  @Roles(Role.HR) @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEmployeeDto, @CurrentUser() u: AuthUser) { return this.svc.update(id, dto, u); }
  @Roles(Role.HR) @Delete(':id') @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() u: AuthUser) { return this.svc.remove(id, u); }
}
