import { environment } from '../../environments/environment';
import { Component, signal, inject } from '@angular/core';
import { NavController } from '@ionic/angular';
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
  error = signal('');
  submitting = signal(false);

  // forgot password modal
  forgotOpen = false;
  resetEmail = '';
  resetCode = '';
  resetPwd = '';
  resetMsg = signal('');
  resetFailed = signal(false);
  resetStep = signal<'email' | 'code' | 'done'>('email');
  resetBusy = signal(false);


  private nav = inject(NavController);

  constructor(public auth: AuthService, private router: Router, public i18n: I18nService) {
    addIcons({ documentTextOutline, lockClosedOutline, mailOutline, personOutline, eyeOutline, eyeOffOutline, logoGoogle });
  }

  /** Ionic can reuse this page; never show the previous user's details. */
  ionViewWillEnter(): void {
    this.email = '';
    this.password = '';
    this.username = '';
    this.error.set('');
    this.isRegister = false;
    this.forgotOpen = false;
  }

  toggleMode(): void {
    this.isRegister = !this.isRegister;
    this.error.set('');
  }

  googleLogin(): void {
    // Redirect to Spring Boot OAuth2 authorization endpoint (use localhost for web dev)
    // NOTE: Requires Google Client ID configured in backend application.properties
    // and matching redirect URI in Google Cloud Console
    window.location.href = `${environment.backendUrl}/oauth2/authorization/google`;
  }

  toggleLang(): void {
    this.i18n.setLang(this.i18n.current === 'ar' ? 'en' : 'ar');
  }

  openForgot(): void {
    this.forgotOpen = true;
    this.resetEmail = this.email || '';
    this.resetPwd = '';
    this.resetCode = '';
    this.resetMsg.set('');
    this.resetFailed.set(false);
    this.resetStep.set('email');
  }
  closeForgot(): void { this.forgotOpen = false; }
  /** Step 1: request a code. The server answers the same way whether or not the email exists. */
  sendResetCode(): void {
    if (!this.resetEmail.trim() || this.resetBusy()) return;
    this.resetBusy.set(true);
    this.resetMsg.set('');
    this.auth.requestResetCode(this.resetEmail.trim()).subscribe({
      next: () => { this.resetBusy.set(false); this.resetStep.set('code'); this.resetFailed.set(false); this.resetMsg.set('login.codeSent'); },
      error: (e: any) => { this.resetBusy.set(false); this.resetFailed.set(true); this.resetMsg.set(e?.error?.error || 'login.resetFailed'); },
    });
  }

  /** Step 2: code + new password. */
  doReset(): void {
    if (this.resetBusy()) return;
    if (this.resetCode.trim().length !== 6 || this.resetPwd.length < 8) {
      this.resetFailed.set(true);
      this.resetMsg.set('login.resetFill');
      return;
    }
    this.resetBusy.set(true);
    this.auth.resetPassword(this.resetEmail.trim(), this.resetCode.trim(), this.resetPwd).subscribe({
      next: () => {
        this.resetBusy.set(false);
        this.resetFailed.set(false);
        this.resetStep.set('done');
        this.resetMsg.set('login.resetDone');
        this.email = this.resetEmail.trim();
        this.resetPwd = '';
        this.resetCode = '';
      },
      error: (e: any) => { this.resetBusy.set(false); this.resetFailed.set(true); this.resetMsg.set(e?.status === 400 || e?.status === 404 ? 'login.badCode' : (e?.error?.error || 'login.resetFailed')); },
    });
  }


  submit(): void {
    if (this.submitting()) return;
    this.submitting.set(true);
    this.error.set('');
    const obs = this.isRegister
      ? this.auth.register(this.username, this.email, this.password)
      : this.auth.login(this.email, this.password);
    obs.pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: () => {
        this.password = '';
        this.nav.navigateRoot('/tabs/dashboard');
      },
      error: (e) => {
        this.error.set(e?.error?.error || this.i18n.t('login.failed'));
      },
    });
  }
}

