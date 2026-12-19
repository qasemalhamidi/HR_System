import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { toParams } from '../http-utils';
import { CreateLeaveDto, Leave, LeaveBalance, LeaveStatus } from '../models/leave';
import { PagedResult } from '../models/paged-result';

@Service()
export class LeaveService {
  private http = inject(HttpClient);
  private url = `${API_URL}/leaves`;

  create(dto: CreateLeaveDto): Observable<Leave> { return this.http.post<Leave>(this.url, dto); }
  my(page: number, pageSize: number): Observable<PagedResult<Leave>> {
    return this.http.get<PagedResult<Leave>>(`${this.url}/my`, { params: toParams({ page, pageSize }) });
  }
  balance(): Observable<LeaveBalance> { return this.http.get<LeaveBalance>(`${this.url}/balance`); }
  cancel(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
  all(q: { page: number; pageSize: number; status?: LeaveStatus }): Observable<PagedResult<Leave>> {
    return this.http.get<PagedResult<Leave>>(this.url, { params: toParams(q) });
  }
  review(id: number, status: 'Approved' | 'Rejected', note?: string): Observable<Leave> {
    return this.http.patch<Leave>(`${this.url}/${id}/review`, { status, note: note || undefined });
  }
}
