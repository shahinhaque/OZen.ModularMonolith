import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest
} from '@angular/common/http';
import { inject } from '@angular/core';
import {
  BehaviorSubject,
  catchError,
  filter,
  switchMap,
  take,
  throwError
} from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProblemDetails } from '../models/api.models';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

function addBearerToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  if (!token || !req.url.startsWith(environment.apiBaseUrl)) {
    return req;
  }
  return req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });
}

/**
 * Attaches the JWT Bearer access token to outgoing API requests.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  return next(addBearerToken(req, auth.getAccessToken()));
};

/**
 * Intercepts 401 Unauthorized responses, rotates the refresh token once using a
 * BehaviorSubject lock for concurrent requests, and retries the failed request.
 */
export const refreshTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (
        !(error instanceof HttpErrorResponse) ||
        error.status !== 401 ||
        req.url.includes('/auth/login') ||
        req.url.includes('/auth/register') ||
        req.url.includes('/auth/refresh')
      ) {
        return throwError(() => error);
      }

      if (!auth.getRefreshToken()) {
        auth.logout(false);
        return throwError(() => error);
      }

      if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject.next(null);

        return auth.refreshToken().pipe(
          switchMap((res) => {
            isRefreshing = false;
            refreshTokenSubject.next(res.accessToken);
            return next(addBearerToken(req, res.accessToken));
          }),
          catchError((refreshErr) => {
            isRefreshing = false;
            auth.logout(false);
            return throwError(() => refreshErr);
          })
        );
      }

      return refreshTokenSubject.pipe(
        filter((token): token is string => token !== null),
        take(1),
        switchMap((token) => next(addBearerToken(req, token)))
      );
    })
  );
};

/**
 * Extracts RFC 7807 ProblemDetails / ValidationProblemDetails and surfaces toast errors.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status !== 401) {
        const problem = error.error as ProblemDetails | undefined;
        let message = problem?.detail || error.message || 'An unexpected error occurred.';

        if (problem?.errors) {
          const firstField = Object.values(problem.errors)[0];
          if (firstField?.length) {
            message = firstField[0];
          }
        }

        toast.error(problem?.title || `Error (${error.status})`, message);
      }
      return throwError(() => error);
    })
  );
};
