import { TranslatePipe } from '../pipes/translate.pipe';
import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { home, documentText, calendar, people, person } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="dashboard">
          <ion-icon name="home"></ion-icon>
          <ion-label>{{ 'dashboard.home' | t }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="notes">
          <ion-icon name="document-text"></ion-icon>
          <ion-label>{{ 'notes.title' | t }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="calendar">
          <ion-icon name="calendar"></ion-icon>
          <ion-label>{{ 'calendar.title' | t }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="friends">
          <ion-icon name="people"></ion-icon>
          <ion-label>{{ 'dashboard.friends' | t }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="profile">
          <ion-icon name="person"></ion-icon>
          <ion-label>{{ 'profile.title' | t }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel, TranslatePipe],
})
export class TabsPage {
  constructor() {
    addIcons({ home, documentText, calendar, people, person });
  }
}
