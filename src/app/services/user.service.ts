import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient) {}
  me(): Observable<any> { return this.http.get<any>(`${API}/users/me`); }
  update(body: any): Observable<any> { return this.http.put<any>(`${API}/users/me`, body); }
  getSettings(): Observable<any> { return this.http.get<any>(`${API}/users/me/settings`); }
  updateSettings(body: any): Observable<any> { return this.http.put<any>(`${API}/users/me/settings`, body); }
  changePassword(oldPwd: string, newPwd: string): Observable<void> {
    return this.http.put<void>(`${API}/auth/password`, { oldPassword: oldPwd, newPassword: newPwd });
  }
}
