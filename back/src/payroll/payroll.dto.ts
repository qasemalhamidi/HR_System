import { Type } from 'class-transformer';
import { IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { PageQuery } from '../common/paging';

export class GeneratePayrollDto {
  @Type(() => Number) @IsInt() @Min(1) @Max(12) month: number;
  @Type(() => Number) @IsInt() @Min(2000) @Max(2100) year: number;
}

export class PayrollQuery extends PageQuery {
  @Type(() => Number) @IsInt() @Min(1) @Max(12) month: number;
  @Type(() => Number) @IsInt() @Min(2000) @Max(2100) year: number;
  @IsOptional() @IsString() search?: string;
}

export class UpdatePayslipDto {
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) allowances?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) otherDeductions?: number;
}
