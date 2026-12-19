import { Service, computed, inject } from '@angular/core';
import { AuthService } from './auth';

export type UserRole = 'HR' | 'Employee';

/** Role of the logged-in user (comes from the JWT-backed session, not from a UI toggle). */
@Service()
export class RoleService {
  private auth = inject(AuthService);
  readonly currentRole = computed<UserRole>(() => this.auth.user()?.role ?? 'Employee');
}
