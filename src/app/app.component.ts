import { Component, OnInit, signal } from '@angular/core';
import { IonApp, IonRouterOutlet, IonToast } from '@ionic/angular';
import { NgIf } from '@angular/common';
import { TranslatePipe } from './pipes/translate.pipe';
import { I18nService } from './services/i18n.service';
import { ErrorService } from './services/error.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [IonApp, IonRouterOutlet, IonToast, NgIf, TranslatePipe],
})
export class AppComponent implements OnInit {
  errorMessage = signal<string | null>(null);
  errorVisible = signal(false);
  darkTheme = signal(document.body.classList.contains('dark'));

  constructor(public i18n: I18nService, private errorService: ErrorService) {}

  ngOnInit(): void {
    const theme = localStorage.getItem('theme') || 'light';
    this.applyTheme(theme === 'dark');
    this.i18n.setLang(localStorage.getItem('lang') || 'en');

    // Subscribe to global errors
    this.errorService.errors.subscribe((err) => {
      if (err) {
        this.errorMessage.set(err.message);
        this.errorVisible.set(true);
      }
    });
  }

  toggleLanguage(): void {
    this.i18n.setLang(this.i18n.current === 'ar' ? 'en' : 'ar');
  }

  toggleTheme(): void {
    this.applyTheme(!this.darkTheme());
  }

  private applyTheme(dark: boolean): void {
    document.body.classList.toggle('dark', dark);
    document.body.classList.toggle('light', !dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    this.darkTheme.set(dark);
  }

  onToastDismiss(): void {
    this.errorVisible.set(false);
    this.errorMessage.set(null);
    this.errorService.clearError();
  }
}
