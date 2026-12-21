import { Component, OnInit, signal, inject } from '@angular/core';
import { I18nService } from '../services/i18n.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons,
  IonItem, IonLabel, IonInput, IonList, IonText, IonIcon, IonSpinner,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonChip } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBackOutline, searchOutline, timeOutline, calendarOutline } from 'ionicons/icons';
import { TranslatePipe } from '../pipes/translate.pipe';
import { NotesService } from '../services/notes.service';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.page.html',
  styleUrls: ['./calendar.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent,
    IonButton, IonButtons, IonItem, IonLabel, IonInput, IonList, IonText, IonIcon, IonSpinner,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonChip, TranslatePipe],
})
export class CalendarPage implements OnInit {
  from = signal('');
  to = signal('');
  notes = signal<any[]>([]);
  loading = signal(false);
  error = signal('');
  private i18n = inject(I18nService);

  constructor(private notesSvc: NotesService, private router: Router) {
    addIcons({ chevronBackOutline, searchOutline, timeOutline, calendarOutline });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }

  ngOnInit(): void {
    const now = new Date();
    this.from.set(this.toLocal(now));
    const later = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    this.to.set(this.toLocal(later));
    this.load();
  }

  toLocal(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  load(): void {
    if (!this.from() || !this.to()) {
      this.error.set('ui.Please select both dates');
      return;
    }
    if (this.from() > this.to()) {
      this.error.set('calendar.invalidRange');
      return;
    }
    this.error.set('');
    this.loading.set(true);
    this.notesSvc.upcoming(this.from(), this.to()).subscribe({
      next: (n) => { this.notes.set(n || []); this.loading.set(false); },
      error: (e: any) => { this.error.set(e?.error?.error || e?.message || 'Failed'); this.loading.set(false); },
    });
  }

  fmt(d: string): string {
    if (!d) return '-';
    try {
      return new Date(d).toLocaleString(this.i18n.current === 'ar' ? 'ar' : 'en-GB', {
        weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
      });
    } catch { return d; }
  }
}
