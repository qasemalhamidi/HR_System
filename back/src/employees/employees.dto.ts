import { Type } from 'class-transformer';
import { IsEmail, IsEnum, IsInt, IsNumber, IsOptional, IsString, Matches, Min, MinLength } from 'class-validator';
import { EmployeeStatus, Role } from '../common/enums';
import { PageQuery } from '../common/paging';
import { PartialType } from '@nestjs/mapped-types';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export class CreateEmployeeDto {
  @IsString() @MinLength(2) fNameAr: string;
  @IsString() @MinLength(2) lNameAr: string;
  @IsString() @MinLength(2) fNameEn: string;
  @IsString() @MinLength(2) lNameEn: string;
  @IsEmail() email: string;
  @IsString() @Matches(/^[0-9+\-\s]{7,20}$/, { message: 'phone is invalid' }) phone: string;
  @Type(() => Number) @IsInt() deptId: number;
  @Type(() => Number) @IsInt() jobTitleId: number;
  @Matches(DATE, { message: 'hireDate must be YYYY-MM-DD' }) hireDate: string;
  @Type(() => Number) @IsNumber() @Min(0) salary: number;
  @IsOptional() @IsEnum(EmployeeStatus) status?: EmployeeStatus;
  @IsOptional() @IsEnum(Role) role?: Role;
  /** Initial login password. */
  @IsString() @MinLength(8) password: string;
}

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {}

export class EmployeeQuery extends PageQuery {
  @IsOptional() @IsString() search?: string;
  @IsOptional() @Type(() => Number) @IsInt() deptId?: number;
  @IsOptional() @IsEnum(EmployeeStatus) status?: EmployeeStatus;
}
