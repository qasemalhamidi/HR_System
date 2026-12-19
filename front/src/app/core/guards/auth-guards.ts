import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLoggedIn() ? true : inject(Router).createUrlTree(['/login']);
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isLoggedIn() ? inject(Router).createUrlTree(['/dashboard']) : true;
};

/** HR-only pages. Employees are sent to the dashboard (the API enforces this too). */
export const hrGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isHr() ? true : inject(Router).createUrlTree(['/dashboard']);
};
