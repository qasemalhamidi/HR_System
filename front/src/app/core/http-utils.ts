import { HttpParams } from '@angular/common/http';

/** Builds HttpParams skipping undefined / null / empty-string values. */
export function toParams(obj: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined && value !== null && value !== '') {
      params = params.set(key, String(value));
    }
  }
  return params;
}
