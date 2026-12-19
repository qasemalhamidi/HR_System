import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { toParams } from '../http-utils';
import { PagedResult } from '../models/paged-result';
import { GenerateResult, PayrollPage, Payslip } from '../models/payroll';

@Service()
export class PayrollService {
  private http = inject(HttpClient);
  private url = `${API_URL}/payroll`;

  list(q: { month: number; year: number; page: number; pageSize: number; search?: string }): Observable<PayrollPage> {
    return this.http.get<PayrollPage>(this.url, { params: toParams(q) });
  }
  generate(month: number, year: number): Observable<GenerateResult> {
    return this.http.post<GenerateResult>(`${this.url}/generate`, { month, year });
  }
  update(id: number, dto: { allowances?: number; otherDeductions?: number }): Observable<Payslip> {
    return this.http.patch<Payslip>(`${this.url}/${id}`, dto);
  }
  my(page = 1, pageSize = 24): Observable<PagedResult<Payslip>> {
    return this.http.get<PagedResult<Payslip>>(`${this.url}/my`, { params: toParams({ page, pageSize }) });
  }
}
