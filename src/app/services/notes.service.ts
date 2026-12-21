import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API = environment.apiUrl;

@Injectable({ providedIn: 'root' })
export class NotesService {
  constructor(private http: HttpClient) {}

  list(type?: string): Observable<any[]> {
    const q = type ? `?type=${encodeURIComponent(type)}` : '';
    return this.http.get(`${API}/notes${q}`) as Observable<any[]>;
  }

  upcoming(from: string, to: string): Observable<any[]> {
    return this.http.get(`${API}/notes/upcoming?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`) as Observable<any[]>;
  }

  create(body: any): Observable<any> {
    return this.http.post(`${API}/notes`, body) as Observable<any>;
  }

  /** Owner can change everything; a user shared with "edit" can change title and contents only. */
  update(id: number, body: any): Observable<any> {
    return this.http.put(`${API}/notes/${id}`, body) as Observable<any>;
  }

  delete(id: number): Observable<void> {
    return this.http.delete(`${API}/notes/${id}`) as unknown as Observable<void>;
  }

  pin(id: number, pinned: boolean): Observable<any> {
    return this.http.put(`${API}/notes/${id}/pin`, { isPinned: pinned }) as Observable<any>;
  }

  searchUsers(q: string): Observable<any[]> {
    return this.http.get(`${API}/users/search?username=${encodeURIComponent(q)}`) as Observable<any[]>;
  }

  share(noteId: number, userId: number, permission: string): Observable<void> {
    return this.http.post(`${API}/notes/${noteId}/share`, { userId, permission }) as unknown as Observable<void>;
  }

  unshare(noteId: number, userId: number): Observable<void> {
    return this.http.delete(`${API}/notes/${noteId}/share/${userId}`) as unknown as Observable<void>;
  }

  listShares(noteId: number): Observable<any[]> {
    return this.http.get(`${API}/notes/${noteId}/shares`) as Observable<any[]>;
  }

  sharedWithMe(): Observable<any[]> {
    return this.http.get(`${API}/notes/shared-with-me`) as Observable<any[]>;
  }

  favorite(id: number, fav: boolean): Observable<void> {
    return this.http.put(`${API}/notes/${id}/favorite`, { isFavorite: fav }) as unknown as Observable<void>;
  }
}
