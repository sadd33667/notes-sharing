import { Subscription } from 'rxjs';
import { refreshWhileVisible } from '../services/visible-refresh';
import { TranslatePipe } from '../pipes/translate.pipe';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonContent } from '@ionic/angular/ion-content';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonText } from '@ionic/angular/ion-text';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonChip } from '@ionic/angular/ion-chip';
import { IonList } from '@ionic/angular/ion-list';
import { IonItem } from '@ionic/angular/ion-item';
import { IonLabel } from '@ionic/angular/ion-label';
import { addIcons } from 'ionicons';
import { chevronBackOutline, shareSocialOutline, starOutline } from 'ionicons/icons';
import { NotesService } from '../services/notes.service';

@Component({
  selector: 'app-shared',
  templateUrl: './shared.page.html',
  styleUrls: ['./shared.page.scss'],
  standalone: true,
  imports: [TranslatePipe, CommonModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons,
    IonText, IonIcon, IonList, IonItem, IonLabel, IonChip],
})
export class SharedPage {
  notes: any[] = [];
  error = '';
  loading = true;
  favoriteError = false;
  readonly saving = new Set<number>();
  readonly saved = new Set<number>();
  constructor(private notesSvc: NotesService, private router: Router) {
    addIcons({ chevronBackOutline, shareSocialOutline, starOutline });
  }
  private refresh?: Subscription;

  ionViewWillEnter(): void {
    this.refresh?.unsubscribe();
    this.refresh = refreshWhileVisible(() => this.load());
  }

  ionViewDidLeave(): void {
    this.refresh?.unsubscribe();
  }

  ngOnDestroy(): void {
    this.refresh?.unsubscribe();
  }
  load(): void {
    this.loading = true;
    this.error = '';
    this.notesSvc.sharedWithMe().subscribe({
      next: (notes) => { this.notes = notes || []; this.loading = false; },
      error: () => { this.error = 'common.loadError'; this.loading = false; },
    });
  }
  favorite(id: number): void {
    if (this.saving.has(id) || this.saved.has(id)) return;
    this.favoriteError = false;
    this.saving.add(id);
    this.notesSvc.favorite(id, true).subscribe({
      next: () => { this.saved.add(id); this.saving.delete(id); },
      error: () => { this.favoriteError = true; this.saving.delete(id); },
    });
  }
  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
  logout(): void { localStorage.removeItem('notes_token'); this.router.navigateByUrl('/login'); }
}
