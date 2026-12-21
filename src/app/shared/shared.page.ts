import { AuthService } from '../services/auth.service';
import { Component, OnInit, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons, IonList, IonItem, IonLabel, IonText, IonIcon, IonChip, IonSpinner } from '@ionic/angular';
import { TranslatePipe } from '../pipes/translate.pipe';
import { NotesService } from '../services/notes.service';
import { addIcons } from 'ionicons';
import { chevronBackOutline, searchOutline, timeOutline, calendarOutline, personOutline, addCircleOutline, shareSocialOutline, bookmarkOutline, bookmark, createOutline } from 'ionicons/icons';

@Component({
  selector: 'app-shared',
  templateUrl: './shared.page.html',
  styleUrls: ['./shared.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons, IonList, IonItem, IonLabel, IonText, IonIcon, IonChip, IonSpinner, TranslatePipe],
})
export class SharedPage implements OnInit {
  notes = signal<any[]>([]);
  error = signal('');
  shareMsg = signal('');
  loading = signal(false);

  // Edit form for notes shared with "edit" permission (title and contents only).
  editing = signal<any | null>(null);
  editTitle = signal('');
  editContent = signal('');
  editMsg = signal('');
  saving = signal(false);

  private auth = inject(AuthService);

  constructor(private notesSvc: NotesService, private router: Router) {
    addIcons({ chevronBackOutline, searchOutline, timeOutline, calendarOutline, personOutline, addCircleOutline, shareSocialOutline, bookmarkOutline, bookmark, createOutline });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.notesSvc.sharedWithMe().subscribe({
      next: (n) => { this.notes.set(n || []); this.loading.set(false); },
      error: (e: any) => { this.loading.set(false); this.error.set(e?.error?.error || e?.message || 'Failed to load'); },
    });
  }

  openEdit(n: any): void {
    this.editing.set(n);
    this.editTitle.set(n.title || '');
    this.editContent.set(n.contents || '');
    this.editMsg.set('');
  }

  closeEdit(): void { this.editing.set(null); }

  saveEdit(): void {
    const n = this.editing();
    if (!n || !this.editTitle().trim() || this.saving()) return;
    this.saving.set(true);
    this.notesSvc.update(n.noteID, { title: this.editTitle(), contents: this.editContent() }).subscribe({
      next: () => { this.saving.set(false); this.editing.set(null); this.shareMsg.set('shared.edited'); this.load(); },
      error: (e: any) => { this.saving.set(false); this.editMsg.set(e?.error?.error || e?.message || 'Failed'); },
    });
  }

  favorite(n: any): void {
    const fav = !n.isFavorite;
    this.notesSvc.favorite(n.noteID, fav).subscribe({
      next: () => {
        this.notes.update((list) => list.map((x) => (x.noteID === n.noteID ? { ...x, isFavorite: fav } : x)));
        this.shareMsg.set(fav ? 'shared.saved' : 'shared.unsaved');
      },
      error: (e: any) => { this.error.set(e?.error?.error || e?.message || 'shared.favoriteError'); },
    });
  }

  unshareUser(noteId: number, userId: number): void {
    this.notesSvc.unshare(noteId, userId).subscribe({
      next: () => { this.shareMsg.set('Unshared'); this.load(); },
      error: (e: any) => { this.error.set(e?.error?.error || e?.message || 'Failed'); },
    });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
  logout(): void { this.auth.logout(); }
}
