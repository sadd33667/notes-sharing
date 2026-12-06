import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonContent } from '@ionic/angular/ion-content';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonItem } from '@ionic/angular/ion-item';
import { IonLabel } from '@ionic/angular/ion-label';
import { IonInput } from '@ionic/angular/ion-input';
import { IonList } from '@ionic/angular/ion-list';
import { IonText } from '@ionic/angular/ion-text';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonSpinner } from '@ionic/angular/ion-spinner';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardHeader } from '@ionic/angular/ion-card-header';
import { IonCardTitle } from '@ionic/angular/ion-card-title';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonChip } from '@ionic/angular/ion-chip';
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
  from = '';
  to = '';
  notes: any[] = [];
  loading = false;
  error = '';

  constructor(private notesSvc: NotesService, private router: Router, private cdr: ChangeDetectorRef) {
    addIcons({ chevronBackOutline, searchOutline, timeOutline, calendarOutline });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }

  ngOnInit(): void {
    const now = new Date();
    this.from = this.toLocal(now);
    const later = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    this.to = this.toLocal(later);
  }

  ionViewWillEnter(): void {
    this.load();
  }

  toLocal(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  load(): void {
    if (!this.from || !this.to) {
      this.error = 'Please select both dates';
      this.cdr.detectChanges();
      return;
    }
    if (this.from > this.to) {
      this.error = 'calendar.invalidRange';
      this.cdr.detectChanges();
      return;
    }
    this.error = '';
    this.loading = true;
    this.cdr.detectChanges();
    this.notesSvc.upcoming(this.from, this.to).subscribe({
      next: (n) => { 
        this.notes = n || []; 
        this.loading = false; 
        this.cdr.detectChanges(); 
      },
      error: (e) => { 
        this.error = e?.error?.error || e?.message || 'Failed to load notes'; 
        this.loading = false; 
        this.cdr.detectChanges(); 
      },
    });
  }

  fmt(d: string): string {
    if (!d) return '-';
    try { return new Date(d).toLocaleString(); } catch { return d; }
  }
}