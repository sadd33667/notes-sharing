import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface AppError {
  code: number;
  message: string;
  timestamp: number;
}

@Injectable({ providedIn: 'root' })
export class ErrorService {
  private errors$ = new BehaviorSubject<AppError | null>(null);
  readonly errors = this.errors$.asObservable();

  showError(code: number, message: string): void {
    this.errors$.next({ code, message, timestamp: Date.now() });
  }

  clearError(): void {
    this.errors$.next(null);
  }

  getLastError(): AppError | null {
    return this.errors$.value;
  }
}
