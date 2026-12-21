import { environment } from '../../environments/environment';
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

const API = environment.apiUrl;

export interface AppNotification {
  notificationID: number;
  type: 'share' | 'friend_request' | 'friend_accept' | 'note_edited' | string;
  isRead: boolean;
  issueDate: string;
  noteId: number | null;
  noteTitle: string | null;
  notifierUsername: string | null;
}

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  /** Unread count for the bell. Updated whenever the list is loaded or something is marked read. */
  readonly unread = signal(0);

  constructor(private http: HttpClient) {}

  list(): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>(`${API}/notifications`).pipe(
      tap((items) => this.unread.set((items || []).filter((n) => !n.isRead).length)),
    );
  }

  /** Refreshes only the bell count (called on navigation, no polling). */
  refreshCount(): void {
    this.list().subscribe({ error: () => {} });
  }

  markRead(id: number): Observable<void> {
    return this.http.put<void>(`${API}/notifications/${id}/read`, {}).pipe(
      tap(() => this.unread.update((c) => Math.max(0, c - 1))),
    );
  }

  markAllRead(): Observable<void> {
    return this.http.put<void>(`${API}/notifications/read-all`, {}).pipe(tap(() => this.unread.set(0)));
  }
}
