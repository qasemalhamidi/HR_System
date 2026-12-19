import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { Dashboard } from '../models/dashboard';

@Service()
export class DashboardService {
  private http = inject(HttpClient);
  get(): Observable<Dashboard> { return this.http.get<Dashboard>(`${API_URL}/dashboard`); }
}
