import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { JobTitle } from '../models/job-title';

@Service()
export class JobTitleService {
  private http = inject(HttpClient);
  getAll(): Observable<JobTitle[]> { return this.http.get<JobTitle[]>(`${API_URL}/job-titles`); }
}
