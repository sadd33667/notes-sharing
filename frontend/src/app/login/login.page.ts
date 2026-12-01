import { Component } from '@angular/core';
import { finalize } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/ion-content';
import { IonItem } from '@ionic/angular/ion-item';
import { IonLabel } from '@ionic/angular/ion-label';
import { IonInput } from '@ionic/angular/ion-input';
import { IonButton } from '@ionic/angular/ion-button';
import { IonText } from '@ionic/angular/ion-text';
import { IonCard } from '@ionic/angular/ion-card';
import { IonCardHeader } from '@ionic/angular/ion-card-header';
import { IonCardTitle } from '@ionic/angular/ion-card-title';
import { IonCardContent } from '@ionic/angular/ion-card-content';
import { IonIcon } from '@ionic/angular/ion-icon';
import { AuthService } from '../services/auth.service';
import { I18nService } from '../services/i18n.service';
import { TranslatePipe } from '../pipes/translate.pipe';
import { addIcons } from 'ionicons';
import { documentTextOutline, lockClosedOutline, mailOutline, personOutline, eyeOutline, eyeOffOutline, logoGoogle } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, IonContent,
    IonItem, IonLabel, IonInput, IonButton, IonText,
    IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonIcon,
    TranslatePipe,
  ],
})
export class LoginPage {
  isRegister = false;
  email = '';
  password = '';
  username = '';
  error = '';
  submitting = false;

  // forgot password modal
  forgotOpen = false;
  resetEmail = '';
  resetPwd = '';
  resetMsg = '';


  constructor(public auth: AuthService, private router: Router, public i18n: I18nService) {
    addIcons({ documentTextOutline, lockClosedOutline, mailOutline, personOutline, eyeOutline, eyeOffOutline, logoGoogle });
  }

  toggleMode(): void {
    this.isRegister = !this.isRegister;
    this.error = '';
  }

  googleLogin(): void {
    // Redirect to Spring Boot OAuth2 authorization endpoint (use localhost for web dev)
    // NOTE: Requires Google Client ID configured in backend application.properties
    // and matching redirect URI in Google Cloud Console
    window.location.href = 'http://localhost:8080/oauth2/authorization/google';
  }

  toggleLang(): void {
    this.i18n.setLang(this.i18n.current === 'ar' ? 'en' : 'ar');
  }

  openForgot(): void {
    this.forgotOpen = true;
    this.resetEmail = this.email || '';
    this.resetPwd = '';
    this.resetMsg = '';
  }
  closeForgot(): void { this.forgotOpen = false; }
  doReset(): void {
    if (!this.resetEmail || !this.resetPwd) { this.resetMsg = 'Email and new password required'; return; }
    this.auth.resetPassword(this.resetEmail, this.resetPwd).subscribe({
      next: () => { this.resetMsg = 'Password reset! You can now login.'; },
      error: (e) => (this.resetMsg = e?.error?.error || e?.message || 'Failed'),
    });
  }

  submit(): void {
    if (this.submitting) return;
    this.submitting = true;
    this.error = '';
    const obs = this.isRegister
      ? this.auth.register(this.username, this.email, this.password)
      : this.auth.login(this.email, this.password);
    obs.pipe(finalize(() => { this.submitting = false; })).subscribe({
      next: () => {
        this.router.navigateByUrl('/tabs/dashboard');
      },
      error: (e) => {
        this.error = e?.error?.error || this.i18n.t('login.failed');
      },
    });
  }
}

