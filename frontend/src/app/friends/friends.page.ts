import { finalize, forkJoin, Observable, Subscription, timeout } from 'rxjs';
import { refreshWhileVisible } from '../services/visible-refresh';
import { TranslatePipe } from '../pipes/translate.pipe';
import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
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
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardHeader } from '@ionic/angular/ion-card-header';
import { IonCardTitle } from '@ionic/angular/ion-card-title';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonIcon } from '@ionic/angular/ion-icon';
import { addIcons } from 'ionicons';
import { chevronBackOutline, personAddOutline, mailOutline, peopleOutline, trashOutline } from 'ionicons/icons';
import { FriendsService } from '../services/friends.service';

@Component({
  selector: 'app-friends',
  templateUrl: './friends.page.html',
  styleUrls: ['./friends.page.scss'],
  standalone: true,
  imports: [TranslatePipe, CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons,
    IonItem, IonLabel, IonInput, IonList, IonText, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonIcon],
})
export class FriendsPage {
  readonly friends = signal<any[]>([]);
  readonly pending = signal<any[]>([]);
  newUsername = '';
  readonly msg = signal('');
  readonly actionFailed = signal(false);
  readonly busy = signal(false);
  readonly loading = signal(true);
  readonly loadFailed = signal(false);
  private request?: Subscription;

  constructor(private friendsSvc: FriendsService, private router: Router) {
    addIcons({ chevronBackOutline, personAddOutline, mailOutline, peopleOutline, trashOutline });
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
    this.request?.unsubscribe();
    this.refresh?.unsubscribe();
  }

  load(): void {
    this.request?.unsubscribe();
    this.request = forkJoin({ friends: this.friendsSvc.list(), pending: this.friendsSvc.pending() }).pipe(timeout(15000), finalize(() => this.loading.set(false))).subscribe({
      next: ({ friends, pending }) => {
        this.friends.set(friends || []);
        this.pending.set(pending || []);
        this.loadFailed.set(false);
        this.loading.set(false);
      },
      error: () => { this.loadFailed.set(true); this.loading.set(false); },
    });
  }

  send(): void {
    const username = this.newUsername.trim();
    if (!username || this.busy()) return;
    this.perform(this.friendsSvc.send(username), 'friends.sent', () => { this.newUsername = ''; });
  }

  accept(id: number): void { this.perform(this.friendsSvc.accept(id), 'friends.accepted'); }
  reject(id: number): void { this.perform(this.friendsSvc.reject(id), 'friends.rejected'); }
  remove(id: number): void { this.perform(this.friendsSvc.remove(id), 'friends.removed'); }

  private perform(request: Observable<unknown>, message: string, onSuccess?: () => void): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.msg.set('');
    this.actionFailed.set(false);
    request.pipe(timeout(15000), finalize(() => { this.busy.set(false); })).subscribe({
      next: () => { onSuccess?.(); this.msg.set(message); this.load(); },
      error: () => { this.actionFailed.set(true); this.msg.set('friends.actionError'); },
    });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
  logout(): void { localStorage.removeItem('notes_token'); this.router.navigateByUrl('/login'); }
}



