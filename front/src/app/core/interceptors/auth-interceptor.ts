import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { catchError, throwError } from 'rxjs';
import { translateApiError } from '../api-errors';
import { API_URL } from '../config';
import { AuthService } from '../services/auth';
import { LanguageService } from '../services/language';
import { Toast } from '../services/toast';

/** Adds the JWT to API calls and turns API errors into toasts (401 → back to login). */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(Toast);
  const lang = inject(LanguageService);
  const translate = inject(TranslateService);

  const isApi = req.url.startsWith(API_URL);
  const token = auth.token();
  const authReq = isApi && token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (!isApi) return throwError(() => err);
      const isLogin = req.url.endsWith('/auth/login');

      if (err.status === 401 && !isLogin) {
        auth.logout();
        toast.error(translate.instant('ERRORS.SESSION_EXPIRED'));
      } else if (err.status === 0) {
        toast.error(translate.instant('ERRORS.NETWORK'));
      } else if (!isLogin) {
        const raw = err.error?.message;
        const message = Array.isArray(raw) ? raw[0] : raw;
        toast.error(message ? translateApiError(message, lang.currentLanguage()) : translate.instant('ERRORS.GENERIC'));
      }
      return throwError(() => err);
    }),
  );
};
