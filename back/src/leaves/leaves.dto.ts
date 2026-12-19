import { IsEnum, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';
import { LeaveStatus, LeaveType } from '../common/enums';
import { PageQuery } from '../common/paging';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class CreateLeaveDto {
  @IsEnum(LeaveType) type: LeaveType;
  @Matches(DATE, { message: 'startDate must be YYYY-MM-DD' }) startDate: string;
  @Matches(DATE, { message: 'endDate must be YYYY-MM-DD' }) endDate: string;
  @IsOptional() @IsString() @MaxLength(500) reason?: string;
}

export class ReviewLeaveDto {
  @IsIn([LeaveStatus.Approved, LeaveStatus.Rejected]) status: LeaveStatus.Approved | LeaveStatus.Rejected;
  @IsOptional() @IsString() @MaxLength(500) note?: string;
}

export class LeaveQuery extends PageQuery {
  @IsOptional() @IsEnum(LeaveStatus) status?: LeaveStatus;
  @IsOptional() @Type(() => Number) @IsInt() employeeId?: number;
}
