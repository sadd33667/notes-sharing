import { Component, OnInit } from '@angular/core';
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
  errorMessage: string | null = null;
  errorVisible = false;

  constructor(public i18n: I18nService, private errorService: ErrorService) {}

  get darkTheme(): boolean {
    return document.body.classList.contains('dark');
  }

  ngOnInit(): void {
    const theme = localStorage.getItem('theme') || 'light';
    document.body.classList.toggle('dark', theme === 'dark');
    this.i18n.setLang(localStorage.getItem('lang') || 'en');
    document.documentElement.setAttribute('dir', localStorage.getItem('lang') === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', localStorage.getItem('lang') || 'en');

    // Subscribe to global errors
    this.errorService.errors.subscribe((err) => {
      if (err) {
        this.errorMessage = err.message;
        this.errorVisible = true;
      }
    });
  }

  toggleLanguage(): void {
    this.i18n.setLang(this.i18n.current === 'ar' ? 'en' : 'ar');
  }

  toggleTheme(): void {
    this.applyTheme(!this.darkTheme);
  }

  private applyTheme(dark: boolean): void {
    document.body.classList.toggle('dark', dark);
    document.body.classList.toggle('light', !dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }

  onToastDismiss(): void {
    this.errorVisible = false;
    this.errorMessage = null;
    this.errorService.clearError();
  }
}
