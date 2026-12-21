import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class FriendsService {
  constructor(private http: HttpClient) {}
  list(): Observable<any[]> { return this.http.get<any[]>(`${API}/friends`); }
  pending(): Observable<any[]> { return this.http.get<any[]>(`${API}/friends/pending`); }
  send(username: string): Observable<any> { return this.http.post<any>(`${API}/friends/request`, { username }); }
  accept(id: number): Observable<void> { return this.http.put<void>(`${API}/friends/${id}/accept`, {}); }
  reject(id: number): Observable<void> { return this.http.put<void>(`${API}/friends/${id}/reject`, {}); }
  remove(id: number): Observable<void> { return this.http.delete<void>(`${API}/friends/${id}`); }
}
