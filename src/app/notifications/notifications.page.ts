import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBackOutline, notificationsOutline, shareSocialOutline, personAddOutline, peopleOutline, createOutline, checkmarkDoneOutline } from 'ionicons/icons';
import { TranslatePipe } from '../pipes/translate.pipe';
import { I18nService } from '../services/i18n.service';
import { AppNotification, NotificationsService } from '../services/notifications.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  standalone: true,
  imports: [CommonModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon, IonSpinner, TranslatePipe],
})
export class NotificationsPage {
  private svc = inject(NotificationsService);
  private router = inject(Router);
  private i18n = inject(I18nService);

  items = signal<AppNotification[]>([]);
  loading = signal(false);
  error = signal('');
  unread = this.svc.unread;

  constructor() {
    addIcons({ chevronBackOutline, notificationsOutline, shareSocialOutline, personAddOutline, peopleOutline, createOutline, checkmarkDoneOutline });
  }

  ionViewWillEnter(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.svc.list().subscribe({
      next: (n) => { this.items.set(n || []); this.loading.set(false); },
      error: (e: any) => { this.loading.set(false); this.error.set(e?.error?.error || 'notif.loadError'); },
    });
  }

  icon(n: AppNotification): string {
    switch (n.type) {
      case 'share': return 'share-social-outline';
      case 'friend_request': return 'person-add-outline';
      case 'friend_accept': return 'people-outline';
      case 'note_edited': return 'create-outline';
      default: return 'notifications-outline';
    }
  }

  /** Message key per type; the name and note title are filled in the template. */
  messageKey(n: AppNotification): string {
    return ['share', 'friend_request', 'friend_accept', 'note_edited'].includes(n.type) ? 'notif.' + n.type : 'notif.other';
  }

  when(d: string): string {
    if (!d) return '';
    const date = new Date(d);
    const mins = Math.round((Date.now() - date.getTime()) / 60000);
    const rtf = new Intl.RelativeTimeFormat(this.i18n.current === 'ar' ? 'ar' : 'en', { numeric: 'auto' });
    if (Math.abs(mins) < 60) return rtf.format(-mins, 'minute');
    if (Math.abs(mins) < 60 * 24) return rtf.format(-Math.round(mins / 60), 'hour');
    if (Math.abs(mins) < 60 * 24 * 7) return rtf.format(-Math.round(mins / 1440), 'day');
    return date.toLocaleDateString(this.i18n.current === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'short' });
  }

  open(n: AppNotification): void {
    const go = () => {
      const target = n.type === 'share' ? '/tabs/shared'
        : n.type === 'note_edited' ? '/tabs/notes'
        : '/tabs/friends';
      this.router.navigateByUrl(target);
    };
    if (n.isRead) { go(); return; }
    this.svc.markRead(n.notificationID).subscribe({
      next: () => { this.items.update((list) => list.map((x) => (x.notificationID === n.notificationID ? { ...x, isRead: true } : x))); go(); },
      error: () => go(),
    });
  }

  markAll(): void {
    this.svc.markAllRead().subscribe({
      next: () => this.items.update((list) => list.map((x) => ({ ...x, isRead: true }))),
    });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
}
