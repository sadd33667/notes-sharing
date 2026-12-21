import { AuthService } from '../services/auth.service';
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonButton, IonButtons, IonIcon, IonSpinner } from '@ionic/angular';
import { TranslatePipe } from '../pipes/translate.pipe';
import { NotificationsService } from '../services/notifications.service';
import { DashboardService } from '../services/dashboard.service';
import { NotesService } from '../services/notes.service';
import { addIcons } from 'ionicons';
import { searchOutline, notificationsOutline, documentTextOutline, shareSocialOutline, peopleOutline, calendarOutline, personOutline, addCircleOutline, chevronBackOutline, timeOutline, trendingUpOutline, bookmarkOutline, logOutOutline } from 'ionicons/icons';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonButton, IonButtons, IonIcon, IonSpinner, TranslatePipe],
})
export class DashboardPage {
  stats = signal<any>({ myNotesCount: 0, sharedWithMeCount: 0, friendsCount: 0 });
  recentNotes = signal<any[]>([]);
  searchQuery = signal('');
  selectedCategory = signal(0);
  categories = [
    { icon: 'document-text-outline', label: 'Subjects' },
    { icon: 'time-outline', label: 'Recent' },
    { icon: 'trending-up-outline', label: 'Popular' },
    { icon: 'bookmark-outline', label: 'Saved' },
  ];
  loading = signal(false);

  private auth = inject(AuthService);
  private notifications = inject(NotificationsService);
  /** Unread count for the bell next to logout. */
  unread = this.notifications.unread;

  constructor(private dash: DashboardService, private notes: NotesService, private router: Router) {
    addIcons({ searchOutline, notificationsOutline, documentTextOutline, shareSocialOutline, peopleOutline, calendarOutline, personOutline, addCircleOutline, chevronBackOutline, timeOutline, trendingUpOutline, bookmarkOutline, logOutOutline });
  }

  ionViewWillEnter(): void {
    this.load();
    this.notifications.refreshCount();
  }

  load(): void {
    this.loading.set(true);
    this.dash.get().subscribe({
      next: (s) => { this.stats.set(s || this.stats()); this.loading.set(false); },
      error: () => { this.loading.set(false); },
    });
    this.notes.list().subscribe({
      next: (n) => { this.recentNotes.set((n || []).slice(0, 5)); this.loading.set(false); },
      error: () => { this.loading.set(false); },
    });
  }

  go(path: string): void { this.router.navigateByUrl(path); }
  logout(): void { this.auth.logout(); }
  selectCategory(i: number): void { this.selectedCategory.set(i); }
}
