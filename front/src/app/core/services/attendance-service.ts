import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { toParams } from '../http-utils';
import { AttendanceRecord, AttendanceRow, MyAttendance, TodayAttendance } from '../models/attendance';
import { PagedResult } from '../models/paged-result';

@Service()
export class AttendanceService {
  private http = inject(HttpClient);
  private url = `${API_URL}/attendance`;

  today(): Observable<TodayAttendance> { return this.http.get<TodayAttendance>(`${this.url}/today`); }
  checkIn(): Observable<AttendanceRecord> { return this.http.post<AttendanceRecord>(`${this.url}/check-in`, {}); }
  checkOut(): Observable<AttendanceRecord> { return this.http.post<AttendanceRecord>(`${this.url}/check-out`, {}); }
  my(month: number, year: number): Observable<MyAttendance> {
    return this.http.get<MyAttendance>(`${this.url}/my`, { params: toParams({ month, year }) });
  }
  list(q: { page: number; pageSize: number; date?: string; deptId?: number; search?: string }): Observable<PagedResult<AttendanceRow>> {
    return this.http.get<PagedResult<AttendanceRow>>(this.url, { params: toParams(q) });
  }
}
