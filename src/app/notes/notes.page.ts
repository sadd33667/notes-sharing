import { AuthService } from '../services/auth.service';
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonList, IonItem, IonItemSliding, IonItemOptions, IonItemOption, IonLabel, IonButton, IonText, IonInput, IonTextarea, IonChip, IonFab, IonFabButton, IonIcon, IonSearchbar, IonToggle, IonRefresher, IonRefresherContent, IonCard, IonCardContent, IonSpinner } from '@ionic/angular';
import { TranslatePipe } from '../pipes/translate.pipe';
import { NotesService } from '../services/notes.service';
import { I18nService } from '../services/i18n.service';
import { addIcons } from 'ionicons';
import { createOutline, add, pin, pinOutline, shareSocialOutline, trashOutline, searchOutline, checkmarkCircle, documentTextOutline } from 'ionicons/icons';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-notes',
  templateUrl: './notes.page.html',
  styleUrls: ['./notes.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonList, IonItem, IonItemSliding, IonItemOptions, IonItemOption, IonLabel, IonButton, IonText, IonInput, IonTextarea, IonChip, IonFab, IonFabButton, IonIcon, IonSearchbar, IonToggle, IonRefresher, IonRefresherContent, IonCard, IonCardContent, IonSpinner, TranslatePipe],
})
export class NotesPage implements OnInit {
  notes = signal<any[]>([]);
  notesCount = computed(() => this.notes().length);

  searchQuery = signal('');
  typeFilter = signal<'all' | 'text' | 'reminder'>('all');
  draftFilter = signal<'all' | 'draft' | 'published'>('all');
  newIsDraft = false;
  newStartDate = '';
  newEndDate = '';

  newTitle = '';
  newContent = '';
  newType = 'text';
  newVisibility = 'private';
  newColor = '';
  error = signal('');
  createMsg = signal('');
  createOpen = signal(false);
  editingId = signal<number | null>(null);

  shareOpen = signal(false);
  shareNoteId: number | null = null;
  shareQuery = signal('');
  shareResults = signal<any[]>([]);
  shareSelectedId: number | null = null;
  shareSelectedName = '';
  sharePerm = 'view';
  shareMsg = signal('');

  loading = signal(false);
  expandedId = signal<number | null>(null);
  readonly colors = ['', '#A78BFA', '#60A5FA', '#34D399', '#FBBF24', '#F87171'];

  private auth = inject(AuthService);
  private i18n = inject(I18nService);

  constructor(private notesSvc: NotesService, private router: Router, private route: ActivatedRoute) {
    addIcons({ createOutline, add, pin, pinOutline, shareSocialOutline, trashOutline, searchOutline, checkmarkCircle, documentTextOutline });
  }

  ngOnInit(): void {
    this.load();
  }

  /** Dashboard's "New note" button links here with ?new=1 to open the form straight away. */
  ionViewDidEnter(): void {
    if (this.route.snapshot.queryParamMap.get('new')) {
      this.openCreate();
      this.router.navigate([], { queryParams: {}, replaceUrl: true });
    }
  }

  load(): void {
    this.loading.set(true);
    this.notesSvc.list().subscribe({
      next: (n) => { this.notes.set(n || []); this.loading.set(false); },
      error: (e: any) => { this.loading.set(false); this.error.set(e?.error?.error || e?.message || 'Failed to load notes'); },
    });
  }

  filteredNotes = computed(() => {
    const q = this.searchQuery().toLowerCase();
    const t = this.typeFilter();
    const d = this.draftFilter();
    return this.notes().filter((n) => {
      const matchQ = !q || (n.title || '').toLowerCase().includes(q) || (n.contents || '').toLowerCase().includes(q);
      const matchT = t === 'all' || n.noteType === t;
      const matchD = d === 'all' || (d === 'draft' ? n.isDraft : !n.isDraft);
      return matchQ && matchT && matchD;
    }).sort((a, b) => Number(!!b.isPinned) - Number(!!a.isPinned));
  });

  toggleExpand(noteId: number): void {
    this.expandedId.set(this.expandedId() === noteId ? null : noteId);
  }

  setTypeFilter(t: 'all' | 'text' | 'reminder'): void { this.typeFilter.set(t); }

  setDraftFilter(f: 'all' | 'draft' | 'published'): void { this.draftFilter.set(f); }

  openEdit(n: any): void {
    this.newTitle = n.title || ''; this.newContent = n.contents || ''; this.newType = n.noteType || 'text';
    this.newVisibility = n.visibility || 'private'; this.newColor = n.color || ''; this.newIsDraft = !!n.isDraft;
    this.newStartDate = (n.startDate || '').slice(0, 16); this.newEndDate = (n.endDate || '').slice(0, 16);
    this.createMsg.set('');
    this.editingId.set(n.noteID);
    this.createOpen.set(true);
  }

  openCreate(): void {
    this.editingId.set(null);
    this.newTitle = ''; this.newContent = ''; this.newType = 'text';
    this.newVisibility = 'private'; this.newColor = ''; this.newIsDraft = false; this.newStartDate = ''; this.newEndDate = ''; this.createMsg.set('');
    this.createOpen.set(true);
  }

  closeCreate(): void { this.createOpen.set(false); }

  create(): void {
    if (!this.newTitle.trim()) return;
    this.createMsg.set('');
    (this.editingId() ? this.notesSvc.update(this.editingId()!, { title: this.newTitle, contents: this.newContent, noteType: this.newType, visibility: this.newVisibility, color: this.newColor || null, isDraft: this.newIsDraft, startDate: this.newStartDate || null, endDate: this.newEndDate || null }) : this.notesSvc.create({ title: this.newTitle, contents: this.newContent, noteType: this.newType, visibility: this.newVisibility, color: this.newColor || null, isDraft: this.newIsDraft, startDate: this.newStartDate || null, endDate: this.newEndDate || null }))
      .subscribe({
        next: () => { this.closeCreate(); this.load(); },
        error: (e: any) => { this.createMsg.set(e?.error?.error || e?.message || 'Failed to create note'); },
      });
  }


  togglePin(noteId: number): void {
    this.notesSvc.pin(noteId, !this.notes().find(n => n.noteID === noteId)?.isPinned).subscribe({ next: () => this.load(), error: (e: any) => { this.error.set(e?.error?.error || ''); } });
  }

  remove(noteId: number): void {
    if (!confirm(this.i18n.t('notes.confirmDelete'))) return;
    this.notesSvc.delete(noteId).subscribe({ next: () => this.load(), error: (e: any) => { this.error.set(e?.error?.error || ''); } });
  }


  openShare(noteId: number): void {
    this.shareNoteId = noteId;
    this.shareOpen.set(true);
    this.shareQuery.set('');
    this.shareResults.set([]);
    this.shareSelectedId = null;
    this.shareSelectedName = '';
    this.sharePerm = 'view';
    this.shareMsg.set('');
  }

  closeShare(): void { this.shareOpen.set(false); }

  doSearch(): void {
    if (!this.shareQuery().trim()) return;
    this.notesSvc.searchUsers(this.shareQuery()).subscribe({
      next: (users) => { this.shareResults.set(users || []); },
      error: (e: any) => { this.shareMsg.set(e?.error?.error || e?.message || 'Failed'); },
    });
  }

  selectUser(userId: number, username: string): void {
    this.shareSelectedId = userId;
    this.shareSelectedName = username;
  }

  doShare(): void {
    if (!this.shareNoteId || !this.shareSelectedId) {
      this.shareMsg.set('notes.pickUser');
      return;
    }
    this.notesSvc.share(this.shareNoteId, this.shareSelectedId, this.sharePerm).subscribe({
      next: () => { this.shareMsg.set('notes.shared'); },
      error: (e: any) => { this.shareMsg.set(e?.error?.error || e?.message || 'Failed'); },
    });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
  logout(): void { this.auth.logout(); }
}
