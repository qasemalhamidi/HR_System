import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { Role } from '../common/enums';
import { Roles } from '../auth/decorators';
import { DepartmentDto, DepartmentsService } from './departments.service';
import { PartialType } from '@nestjs/mapped-types';

class UpdateDepartmentDto extends PartialType(DepartmentDto) {}

@Controller('departments')
export class DepartmentsController {
  constructor(private svc: DepartmentsService) {}

  @Get() findAll() { return this.svc.findAll(); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.svc.findOne(id); }

  @Roles(Role.HR) @Post() create(@Body() dto: DepartmentDto) { return this.svc.create(dto); }
  @Roles(Role.HR) @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateDepartmentDto) { return this.svc.update(id, dto); }
  @Roles(Role.HR) @Delete(':id') @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number) { return this.svc.remove(id); }
}
