import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { toParams } from '../http-utils';
import { CreateEmployeeDto, Employee, EmployeeQuery, UpdateEmployeeDto } from '../models/employee';
import { PagedResult } from '../models/paged-result';

@Service()
export class EmployeeService {
  private http = inject(HttpClient);
  private url = `${API_URL}/employees`;

  getAll(query: EmployeeQuery): Observable<PagedResult<Employee>> {
    return this.http.get<PagedResult<Employee>>(this.url, { params: toParams(query) });
  }
  getById(id: number): Observable<Employee> { return this.http.get<Employee>(`${this.url}/${id}`); }
  getMe(): Observable<Employee> { return this.http.get<Employee>(`${this.url}/me`); }
  create(dto: CreateEmployeeDto): Observable<Employee> { return this.http.post<Employee>(this.url, dto); }
  update(id: number, dto: UpdateEmployeeDto): Observable<Employee> { return this.http.patch<Employee>(`${this.url}/${id}`, dto); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
