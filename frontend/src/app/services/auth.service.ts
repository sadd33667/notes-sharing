import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

const API = 'http://localhost:8080/api';
const TOKEN_KEY = 'notes_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private token$ = new BehaviorSubject<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly isLoggedIn$ = this.token$.asObservable();

  constructor(private http: HttpClient) {}

  get token(): string | null {
    return this.token$.value;
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${API}/auth/login`, { email, password }).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        this.token$.next(res.token);
      })
    );
  }

  register(username: string, email: string, password: string): Observable<any> {
    return this.http.post<any>(`${API}/auth/register`, { username, email, password }).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.token);
        this.token$.next(res.token);
      })
    );
  }

  resetPassword(email: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${API}/auth/reset-password`, { email, newPassword });
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.token$.next(null);
  }
}
