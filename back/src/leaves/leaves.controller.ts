import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { AuthUser } from '../auth/auth.types';
import { CurrentUser, Roles } from '../auth/decorators';
import { Role } from '../common/enums';
import { PageQuery } from '../common/paging';
import { CreateLeaveDto, LeaveQuery, ReviewLeaveDto } from './leaves.dto';
import { LeavesService } from './leaves.service';

@Controller('leaves')
export class LeavesController {
  constructor(private svc: LeavesService) {}

  @Post() create(@CurrentUser() u: AuthUser, @Body() dto: CreateLeaveDto) { return this.svc.create(u.employeeId, dto); }
  @Get('my') my(@CurrentUser() u: AuthUser, @Query() q: PageQuery) { return this.svc.my(u.employeeId, q); }
  @Get('balance') balance(@CurrentUser() u: AuthUser) { return this.svc.balance(u.employeeId); }
  @Delete(':id') @HttpCode(204)
  cancel(@CurrentUser() u: AuthUser, @Param('id', ParseIntPipe) id: number) { return this.svc.cancel(id, u.employeeId); }

  @Roles(Role.HR) @Get() findAll(@Query() q: LeaveQuery) { return this.svc.findAll(q); }
  @Roles(Role.HR) @Patch(':id/review')
  review(@Param('id', ParseIntPipe) id: number, @Body() dto: ReviewLeaveDto, @CurrentUser() u: AuthUser) { return this.svc.review(id, dto, u); }
}
