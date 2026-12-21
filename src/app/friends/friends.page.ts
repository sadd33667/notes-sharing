import { AuthService } from '../services/auth.service';
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons,
  IonItem, IonLabel, IonInput, IonList, IonText, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { chevronBackOutline, personAddOutline, mailOutline, peopleOutline, trashOutline } from 'ionicons/icons';
import { TranslatePipe } from '../pipes/translate.pipe';
import { FriendsService } from '../services/friends.service';
import { NotesService } from '../services/notes.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-friends',
  templateUrl: './friends.page.html',
  styleUrls: ['./friends.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons,
    IonItem, IonLabel, IonInput, IonList, IonText, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonIcon, IonSpinner, TranslatePipe],
})
export class FriendsPage {
  friends = signal<any[]>([]);
  pending = signal<any[]>([]);
  newUsername = signal('');
  msg = signal('');
  actionFailed = signal(false);
  busy = signal(false);
  loading = signal(true);
  loadFailed = signal(false);
  private request?: Subscription;

  private auth = inject(AuthService);

  constructor(private friendsSvc: FriendsService, private notesSvc: NotesService, private router: Router) {
    addIcons({ chevronBackOutline, personAddOutline, mailOutline, peopleOutline, trashOutline });
  }

  ionViewWillEnter(): void {
    this.load();
  }

  load(): void {
    this.request?.unsubscribe();
    this.loadFailed.set(false);
    if (!this.friends().length && !this.pending().length) this.loading.set(true);
    this.request = this.friendsSvc.list().subscribe({
      next: (f) => { this.friends.set(f || []); this.loading.set(false); },
      error: () => { this.loading.set(false); this.loadFailed.set(true); },
    });
    this.friendsSvc.pending().subscribe({
      next: (p) => { this.pending.set(p || []); this.loading.set(false); },
      error: () => { this.loading.set(false); },
    });
  }

  send(): void {
    const username = this.newUsername().trim();
    if (!username || this.busy()) return;
    this.busy.set(true);
    this.friendsSvc.send(username).subscribe({
      next: () => { this.busy.set(false); this.msg.set('friends.sent'); this.actionFailed.set(false); this.newUsername.set(''); this.load(); },
      error: (e: any) => { this.busy.set(false); this.msg.set(e?.error?.error || e?.message || 'friends.actionError'); this.actionFailed.set(true); },
    });
  }

  accept(id: number): void { this.friendsSvc.accept(id).subscribe({ next: () => this.load(), error: () => {} }); }
  reject(id: number): void { this.friendsSvc.reject(id).subscribe({ next: () => this.load(), error: () => {} }); }
  remove(id: number): void { this.friendsSvc.remove(id).subscribe({ next: () => this.load(), error: () => {} }); }
  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
  logout(): void { this.auth.logout(); }
}
