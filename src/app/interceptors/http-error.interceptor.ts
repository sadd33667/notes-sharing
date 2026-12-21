import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { NavController } from '@ionic/angular';
import { catchError, throwError } from 'rxjs';
import { ErrorService } from '../services/error.service';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const nav = inject(NavController);
  const errorService = inject(ErrorService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unknown error occurred';
      let errorCode = error.status;

      if (error.error instanceof ErrorEvent) {
        // Client-side error
        errorMessage = `Network error: ${error.error.message}`;
        errorCode = 0;
      } else {
        // Server-side error
        switch (error.status) {
          case 400:
            errorMessage = error.error?.error || 'Bad request. Please check your input.';
            break;
          case 401:
            errorMessage = 'Session expired. Please login again.';
            localStorage.removeItem('notes_token');
            nav.navigateRoot('/login', { animated: false });
            break;
          case 403:
            errorMessage = error.error?.error || 'Access denied.';
            break;
          case 404:
            errorMessage = error.error?.error || 'Resource not found.';
            break;
          case 409:
            errorMessage = error.error?.error || 'Conflict. Resource already exists.';
            break;
          case 429:
            errorMessage = 'Too many requests. Please wait and try again.';
            break;
          case 500:
            errorMessage = 'Server error. Please try again later.';
            break;
          case 503:
            errorMessage = 'Service unavailable. Please try again later.';
            break;
          default:
            errorMessage = error.error?.error || `Error ${error.status}: ${error.statusText}`;
        }
      }

      // Show error via ErrorService (for toast/notification)
      errorService.showError(errorCode, errorMessage);

      // Re-throw for component-level handling
      return throwError(() => ({ code: errorCode, message: errorMessage, original: error }));
    })
  );
};
