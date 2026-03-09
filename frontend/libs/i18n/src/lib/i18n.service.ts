import { Injectable, signal } from '@angular/core';

export type Locale = 'en' | 'ar';

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly currentLocale = signal<Locale>('en');
  readonly direction = signal<'ltr' | 'rtl'>('ltr');

  setLocale(locale: Locale): void {
    this.currentLocale.set(locale);
    this.direction.set(locale === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('dir', this.direction());
    document.documentElement.setAttribute('lang', locale);
  }

  toggle(): void {
    this.setLocale(this.currentLocale() === 'en' ? 'ar' : 'en');
  }
}
