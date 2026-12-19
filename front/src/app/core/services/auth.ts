import { HttpClient } from '@angular/common/http';
import { Service, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config';
import { AuthUser, LoginResponse } from '../models/auth';

const TOKEN_KEY = 'app-token';
const USER_KEY = 'app-user';

@Service()
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly user = signal<AuthUser | null>(this.loadUser());
  readonly isLoggedIn = computed(() => this.user() !== null && !!this.token());
  readonly isHr = computed(() => this.user()?.role === 'HR');

  token(): string | null {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${API_URL}/auth/login`, { email, password }).pipe(
      tap((res) => {
        try {
          localStorage.setItem(TOKEN_KEY, res.accessToken);
          localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        } catch { /* storage unavailable */ }
        this.user.set(res.user);
      }),
    );
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.http.post<{ success: boolean }>(`${API_URL}/auth/change-password`, { currentPassword, newPassword });
  }

  logout(redirect = true): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch { /* ignore */ }
    this.user.set(null);
    if (redirect) this.router.navigateByUrl('/login');
  }

  private loadUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw && localStorage.getItem(TOKEN_KEY) ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }
}
