import { I18nService } from '../services/i18n.service';
import { TranslatePipe } from '../pipes/translate.pipe';
import { finalize, timeout } from 'rxjs';
import { Component, OnInit, signal } from '@angular/core';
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
import { IonText } from '@ionic/angular/ion-text';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardHeader } from '@ionic/angular/ion-card-header';
import { IonCardTitle } from '@ionic/angular/ion-card-title';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonToggle } from '@ionic/angular/ion-toggle';
import { IonSelect } from '@ionic/angular/ion-select';
import { IonSelectOption } from '@ionic/angular/ion-select-option';
import { IonIcon } from '@ionic/angular/ion-icon';
import { addIcons } from 'ionicons';
import { chevronBackOutline, logOutOutline, personOutline, callOutline, imageOutline, mailOutline, moonOutline, languageOutline, notificationsOutline, shieldCheckmarkOutline, lockClosedOutline, keyOutline } from 'ionicons/icons';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [TranslatePipe, CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons,
    IonItem, IonLabel, IonInput, IonText, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonToggle, IonSelect, IonSelectOption, IonIcon],
})
export class ProfilePage implements OnInit {
  profile: any = {};
  readonly loadingProfile = signal(true);
  readonly loadingSettings = signal(true);
  readonly profileFailed = signal(false);
  readonly settingsFailed = signal(false);
  settings: any = { theme: 'light', language: localStorage.getItem('lang') || 'en', notificationsEnabled: true, twoFactorEnabled: false };
  localAvatar = '';
  avatarError = false;
  oldPwd = '';
  newPwd = '';
  msg = '';
  setMsg = '';
  pwdMsg = '';

  constructor(private user: UserService, private router: Router, private i18n: I18nService) {
    addIcons({ chevronBackOutline, logOutOutline, personOutline, callOutline, imageOutline, mailOutline,
      moonOutline, languageOutline, notificationsOutline, shieldCheckmarkOutline, lockClosedOutline, keyOutline });
  }

  ngOnInit(): void { this.load(); }

  onThemeChange(): void {
    this.applyTheme(this.settings.theme);
  }

  load(): void {
    this.loadingProfile.set(true);
    this.loadingSettings.set(true);
    this.profileFailed.set(false);
    this.settingsFailed.set(false);

    this.user.me().pipe(timeout(15000), finalize(() => this.loadingProfile.set(false))).subscribe({
      next: (profile) => {
        this.profile = profile || {};
        this.localAvatar = this.profile.email ? localStorage.getItem(this.avatarKey) || '' : '';
        this.loadingProfile.set(false);
      },
      error: () => { this.profileFailed.set(true); this.loadingProfile.set(false); },
    });

    this.user.getSettings().pipe(timeout(15000), finalize(() => this.loadingSettings.set(false))).subscribe({
      next: (settings) => {
        this.settings = { ...this.settings, ...settings, theme: localStorage.getItem('theme') || 'light', language: this.i18n.current };
        this.applyTheme(this.settings.theme);
        this.loadingSettings.set(false);
      },
      error: () => { this.settingsFailed.set(true); this.loadingSettings.set(false); },
    });
  }

  private get avatarKey(): string {
    return `notes-avatar:${this.profile.email}`;
  }

  async chooseAvatar(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || !this.profile.email) return;
    this.avatarError = false;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      this.avatarError = true;
      return;
    }

    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const scale = Math.min(1, 256 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas unavailable');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const avatar = canvas.toDataURL('image/webp', 0.82);
      localStorage.setItem(this.avatarKey, avatar);
      this.localAvatar = avatar;
    } catch {
      this.avatarError = true;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  removeLocalAvatar(): void {
    localStorage.removeItem(this.avatarKey);
    this.localAvatar = '';
    this.avatarError = false;
  }

  applyTheme(theme: string): void {
    document.body.classList.toggle('dark', theme === 'dark');
    document.body.classList.toggle('light', theme === 'light');
    localStorage.setItem('theme', theme || 'light');
  }

  saveProfile(): void {
    if (this.loadingProfile() || this.profileFailed()) return;
    this.user.update({
      bio: this.profile.bio, phoneNumber: this.profile.phoneNumber,
      image: this.profile.image, secondaryEmail: this.profile.secondaryEmail,
    }).subscribe({
      next: (p) => { this.profile = p; this.msg = 'Saved!'; },
      error: (e) => (this.msg = e?.error?.error || e?.message || 'Failed'),
    });
  }

  saveSettings(): void {
    if (this.loadingSettings() || this.settingsFailed()) return;
    this.user.updateSettings(this.settings).subscribe({
      next: (s) => { this.settings = s; this.applyTheme(s?.theme); this.i18n.setLang(s?.language || this.settings.language); this.setMsg = 'Saved!'; },
      error: (e) => (this.setMsg = e?.error?.error || e?.message || 'Failed'),
    });
  }

  changePwd(): void {
    if (!this.oldPwd || !this.newPwd) return;
    this.user.changePassword(this.oldPwd, this.newPwd).subscribe({
      next: () => { this.pwdMsg = 'Password changed!'; this.oldPwd = ''; this.newPwd = ''; },
      error: (e) => (this.pwdMsg = e?.error?.error || e?.message || 'Failed'),
    });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
  logout(): void { localStorage.removeItem('notes_token'); this.router.navigateByUrl('/login'); }
}



