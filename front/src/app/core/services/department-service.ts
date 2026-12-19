import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { Department, DepartmentDto } from '../models/department';

@Service()
export class DepartmentService {
  private http = inject(HttpClient);
  private url = `${API_URL}/departments`;

  getAll(): Observable<Department[]> { return this.http.get<Department[]>(this.url); }
  getById(id: number): Observable<Department> { return this.http.get<Department>(`${this.url}/${id}`); }
  create(dto: DepartmentDto): Observable<Department> { return this.http.post<Department>(this.url, dto); }
  update(id: number, dto: Partial<DepartmentDto>): Observable<Department> { return this.http.patch<Department>(`${this.url}/${id}`, dto); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
