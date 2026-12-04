import { Subscription } from 'rxjs';
import { refreshWhileVisible } from '../services/visible-refresh';
import { TranslatePipe } from '../pipes/translate.pipe';
import { Component, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonContent } from '@ionic/angular/ion-content';
import { IonList } from '@ionic/angular/ion-list';
import { IonItem } from '@ionic/angular/ion-item';
import { IonItemSliding } from '@ionic/angular/ion-item-sliding';
import { IonItemOptions } from '@ionic/angular/ion-item-options';
import { IonItemOption } from '@ionic/angular/ion-item-option';
import { IonLabel } from '@ionic/angular/ion-label';
import { IonButton } from '@ionic/angular/ion-button';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonText } from '@ionic/angular/ion-text';
import { IonInput } from '@ionic/angular/ion-input';
import { IonTextarea } from '@ionic/angular/ion-textarea';
import { IonChip } from '@ionic/angular/ion-chip';
import { IonIcon } from '@ionic/angular/ion-icon';
import { IonSearchbar } from '@ionic/angular/ion-searchbar';
import { IonToggle } from '@ionic/angular/ion-toggle';
import { IonRefresher } from '@ionic/angular/ion-refresher';
import { IonRefresherContent } from '@ionic/angular/ion-refresher-content';
import { Camera, CameraResultType } from '@capacitor/camera';
import { NotesService } from '../services/notes.service';
import { addIcons } from 'ionicons';
import { add, pin, pinOutline, shareSocialOutline, trashOutline } from 'ionicons/icons';

@Component({
  selector: 'app-notes',
  templateUrl: './notes.page.html',
  styleUrls: ['./notes.page.scss'],
  standalone: true,
  imports: [TranslatePipe, CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem,
    IonItemSliding, IonItemOptions, IonItemOption, IonLabel, IonButton, IonButtons, IonText, IonInput,
    IonTextarea, IonChip,
    IonIcon, IonSearchbar, IonToggle, IonRefresher, IonRefresherContent],
})
export class NotesPage {
  notes = signal<any[]>([]);
  notesCount = computed(() => this.notes().length);
  filteredNotes = computed(() => {
    const q = this.searchQuery().toLowerCase();
    const t = this.typeFilter();
    const d = this.draftFilter();
    return this.notes().filter((n) => {
      const matchQ = !q || (n.title || '').toLowerCase().includes(q) || (n.contents || '').toLowerCase().includes(q);
      const matchT = !t || n.noteType === t;
      const matchD = d === 'all' || (d === 'draft' ? n.isDraft : !n.isDraft);
      return matchQ && matchT && matchD;
    });
  });

  newTitle = '';
  newContent = '';
  newType = 'text';
  newVisibility = 'private';
  newColor = '';
  photo: string | null = null;
  error = '';
  loading = true;
  loadFailed = false;
  createMsg = '';
  createOpen = false;

  searchQuery = signal('');
  typeFilter = signal('');
  draftFilter = signal<'all' | 'draft' | 'published'>('all');
  newIsDraft = false;
  newStartDate = '';
  newEndDate = '';

  // share modal
  shareOpen = false;
  shareNoteId: number | null = null;
  shareQuery = '';
  shareResults: any[] = [];
  shareSelectedId: number | null = null;
  shareSelectedName = '';
  sharePerm = 'view';
  shareMsg = '';

  constructor(private notesSvc: NotesService, private router: Router) {
    addIcons({ add, pin, pinOutline, shareSocialOutline, trashOutline });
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
    this.loadFailed = false;
    this.notesSvc.list().subscribe({
      next: (n) => { this.notes.set(n || []); this.loading = false; },
      error: () => { this.loading = false; this.loadFailed = true; },
    });
  }

  filterNotes(): void { /* computed handles it */ }

  setTypeFilter(t: string): void { this.typeFilter.set(t); }

  openCreate(): void {
    this.newTitle = ''; this.newContent = ''; this.newType = 'text';
    this.newVisibility = 'private'; this.newColor = ''; this.newIsDraft = false; this.newStartDate = ''; this.newEndDate = ''; this.createMsg = '';
    this.createOpen = true;
  }

  doRefresh(event: any): void {
    this.load();
    setTimeout(() => event.target.complete(), 500);
  }

  setDraftFilter(f: 'all' | 'draft' | 'published'): void { this.draftFilter.set(f); }
  closeCreate(): void { this.createOpen = false; }

  create(): void {
    if (!this.newTitle.trim()) return;
    this.notesSvc.create({ title: this.newTitle, contents: this.newContent, noteType: this.newType, visibility: this.newVisibility, color: this.newColor || null, isDraft: this.newIsDraft, startDate: this.newStartDate || null, endDate: this.newEndDate || null })
      .subscribe({
        next: () => { this.closeCreate(); this.load(); },
        error: (e) => (this.createMsg = e?.error?.error || e?.message || 'Failed'),
      });
  }

  selectedNote: { title: string; contents?: string } | null = null;

  viewNote(note: { title: string; contents?: string }): void {
    this.selectedNote = note;
  }

  togglePin(n: any): void {
    this.notesSvc.pin(n.noteID, !n.isPinned).subscribe({ next: () => this.load(), error: (e) => (this.error = e?.error?.error || '') });
  }

  remove(id: number): void {
    this.notesSvc.delete(id).subscribe({ next: () => this.load(), error: (e) => (this.error = e?.error?.error || '') });
  }

  async takePhoto(): Promise<void> {
    try {
      const img = await Camera.getPhoto({ quality: 80, resultType: CameraResultType.DataUrl });
      this.photo = img.dataUrl || null;
    } catch (e: any) {
      this.error = e?.message || 'Camera cancelled';
    }
  }

  openShare(n: any): void {
    this.shareNoteId = n.noteID;
    this.shareOpen = true;
    this.shareQuery = '';
    this.shareResults = [];
    this.shareSelectedId = null;
    this.shareSelectedName = '';
    this.sharePerm = 'view';
    this.shareMsg = '';
  }
  closeShare(): void { this.shareOpen = false; }

  doSearch(): void {
    if (!this.shareQuery.trim()) return;
    this.notesSvc.searchUsers(this.shareQuery).subscribe({
      next: (u) => (this.shareResults = u || []),
      error: (e) => (this.shareMsg = e?.error?.error || e?.message || 'Failed'),
    });
  }

  selectUser(u: any): void {
    this.shareSelectedId = u.userID;
    this.shareSelectedName = u.username;
  }

  doShare(): void {
    if (!this.shareNoteId || !this.shareSelectedId) { this.shareMsg = 'Select a user first'; return; }
    this.notesSvc.share(this.shareNoteId, this.shareSelectedId, this.sharePerm).subscribe({
      next: () => { this.shareMsg = 'Shared!'; },
      error: (e) => (this.shareMsg = e?.error?.error || e?.message || 'Failed'),
    });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
  logout(): void { localStorage.removeItem('notes_token'); this.router.navigateByUrl('/login'); }
}

