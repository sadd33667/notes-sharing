import { Component, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonContent } from '@ionic/angular/ion-content';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonSpinner } from '@ionic/angular/ion-spinner';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardHeader } from '@ionic/angular/ion-card-header';
import { IonCardTitle } from '@ionic/angular/ion-card-title';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../services/dashboard.service';
import { NotesService } from '../services/notes.service';
import { addIcons } from 'ionicons';
import { searchOutline, notificationsOutline, documentTextOutline, shareSocialOutline, peopleOutline, calendarOutline, personOutline, addCircleOutline, chevronBackOutline, timeOutline, trendingUpOutline, bookmarkOutline } from 'ionicons/icons';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons, IonIcon, IonSpinner, IonCard, IonCardHeader, IonCardTitle, IonCardContent],
})
export class DashboardPage implements OnInit {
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
  loading = signal(true);

  constructor(private dash: DashboardService, private notes: NotesService, private router: Router) {
    addIcons({ searchOutline, notificationsOutline, documentTextOutline, shareSocialOutline, peopleOutline, calendarOutline, personOutline, addCircleOutline, chevronBackOutline, timeOutline, trendingUpOutline, bookmarkOutline });
  }

  ngOnInit(): void { this.load(); }

  ionViewWillEnter(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.dash.get().subscribe({
      next: (s) => { this.stats.set(s || this.stats()); },
      error: () => {},
    });
    this.notes.list().subscribe({
      next: (n) => { this.recentNotes.set((n || []).slice(0, 5)); this.loading.set(false); },
      error: () => { this.loading.set(false); },
    });
  }

  go(path: string): void { this.router.navigateByUrl(path); }
  logout(): void { localStorage.removeItem('notes_token'); this.router.navigateByUrl('/login'); }
  selectCategory(i: number): void { this.selectedCategory.set(i); }
}
