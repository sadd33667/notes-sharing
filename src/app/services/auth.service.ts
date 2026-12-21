import { environment } from '../../environments/environment';
import { Injectable, inject } from '@angular/core';
import { NavController } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

const API = environment.apiUrl;
const TOKEN_KEY = 'notes_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private token$ = new BehaviorSubject<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly isLoggedIn$ = this.token$.asObservable();

  private nav = inject(NavController);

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

  /** Step 1: ask the server to issue a 6-digit reset code for this email. */
  requestResetCode(email: string): Observable<void> {
    return this.http.post<void>(`${API}/auth/forgot-password`, { email });
  }

  /** Step 2: set a new password using that code. */
  resetPassword(email: string, code: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${API}/auth/reset-password`, { email, code, newPassword });
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.token$.next(null);
    // navigateRoot throws away every cached page, so nothing from this account
    // (lists, form values) is still on screen for whoever signs in next.
    this.nav.navigateRoot('/login', { animated: false });
  }
}
