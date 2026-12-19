import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PageQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  page: number = 1;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
  pageSize: number = 10;
}

export interface PagedResult<T> { items: T[]; total: number; page: number; pageSize: number }

export const paged = <T>(items: T[], total: number, q: PageQuery): PagedResult<T> =>
  ({ items, total, page: q.page, pageSize: q.pageSize });
