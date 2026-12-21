import { AuthService } from '../services/auth.service';
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons, IonItem, IonLabel, IonInput, IonText, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonSelect, IonSelectOption, IonToggle, IonIcon } from '@ionic/angular';
import { TranslatePipe } from '../pipes/translate.pipe';
import { UserService } from '../services/user.service';
import { addIcons } from 'ionicons';
import { chevronBackOutline, logOutOutline, personOutline, callOutline, imageOutline, mailOutline, moonOutline, languageOutline, notificationsOutline, shieldCheckmarkOutline, lockClosedOutline, keyOutline, cameraOutline, trashOutline } from 'ionicons/icons';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonButtons, IonItem, IonLabel, IonInput, IonText, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonToggle, IonSelect, IonSelectOption, IonIcon, TranslatePipe],
})
export class ProfilePage implements OnInit {
  profile = signal<any>({});
  settings = signal<any>({ theme: 'light', language: 'en', notificationsEnabled: true, twoFactorEnabled: false });
  msg = signal('');
  setMsg = signal('');
  pwdMsg = signal('');
  oldPwd = signal('');
  newPwd = signal('');

  /** Photo picked from the device; kept in localStorage because the API's image field only fits a short URL. */
  localAvatar = signal<string | null>(null);
  avatarError = signal(false);
  avatar = computed(() => this.localAvatar() || this.profile().image || null);

  private auth = inject(AuthService);

  constructor(private user: UserService, private router: Router) {
    addIcons({ chevronBackOutline, logOutOutline, personOutline, callOutline, imageOutline, mailOutline, moonOutline, languageOutline, notificationsOutline, shieldCheckmarkOutline, lockClosedOutline, keyOutline, cameraOutline, trashOutline });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.user.me().subscribe({
      next: (p) => { this.profile.set(p || {}); this.localAvatar.set(this.readAvatar()); },
      error: () => {},
    });
    this.user.getSettings().subscribe({
      next: (s) => { this.settings.set(s || {}); },
      error: () => {},
    });
  }

  applyTheme(theme: string): void {
    document.body.classList.toggle('dark', theme === 'dark');
    document.body.classList.toggle('light', theme === 'light');
    localStorage.setItem('theme', theme || 'light');
  }

  onThemeChange(): void {
    this.applyTheme(this.settings().theme);
  }

  setField(key: string, value: any): void {
    this.profile.update((p) => ({ ...p, [key]: value }));
  }

  private avatarKey(): string {
    return `avatar_${this.profile().userID ?? 'me'}`;
  }

  private readAvatar(): string | null {
    try { return localStorage.getItem(this.avatarKey()); } catch { return null; }
  }

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const okType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
    if (!okType || file.size > 10 * 1024 * 1024) {
      this.avatarError.set(true);
      return;
    }
    this.avatarError.set(false);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      // Center-crop to a square and shrink to 256px so it fits comfortably in localStorage.
      const size = 256;
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      canvas.getContext('2d')!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      try { localStorage.setItem(this.avatarKey(), dataUrl); } catch { /* storage full: still show it for this session */ }
      this.localAvatar.set(dataUrl);
    };
    img.onerror = () => { URL.revokeObjectURL(url); this.avatarError.set(true); };
    img.src = url;
  }

  removePhoto(): void {
    try { localStorage.removeItem(this.avatarKey()); } catch { /* ignore */ }
    this.localAvatar.set(null);
  }

  setSetting(key: string, value: any): void {
    this.settings.update((st) => ({ ...st, [key]: value }));
  }

  saveProfile(): void {
    this.user.update({
      bio: this.profile().bio,
      phoneNumber: this.profile().phoneNumber,
      image: this.profile().image,
      secondaryEmail: this.profile().secondaryEmail,
    }).subscribe({
      next: (p) => { this.profile.set(p || {}); this.msg.set('Saved!'); },
      error: (e: any) => { this.msg.set(e?.error?.error || e?.message || 'Failed'); },
    });
  }

  saveSettings(): void {
    this.user.updateSettings({ ...this.settings(), theme: localStorage.getItem('theme') || 'light' }).subscribe({
      next: (s) => { this.settings.set(s || {}); this.setMsg.set('Saved!'); },
      error: (e: any) => { this.setMsg.set(e?.error?.error || e?.message || 'Failed'); },
    });
  }

  changePwd(): void {
    if (!this.oldPwd() || !this.newPwd()) return;
    this.user.changePassword(this.oldPwd(), this.newPwd()).subscribe({
      next: () => { this.pwdMsg.set('Password changed!'); this.oldPwd.set(''); this.newPwd.set(''); },
      error: (e: any) => { this.pwdMsg.set(e?.error?.error || e?.message || 'Failed'); },
    });
  }

  goBack(): void { this.router.navigateByUrl('/tabs/dashboard'); }
  logout(): void { this.auth.logout(); }
}
