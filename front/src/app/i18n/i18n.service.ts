import { Injectable, signal, computed } from '@angular/core';
import { es } from './es';
import { en } from './en';

export type Lang = 'es' | 'en';

const STORAGE_KEY = 'inventariopr-lang';
const dictionaries: Record<Lang, Record<string, string>> = { es, en };

@Injectable({ providedIn: 'root' })
export class I18nService {
  lang = signal<Lang>(this.loadLang());

  private loadLang(): Lang {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'es') return saved;
    } catch {}
    return 'es';
  }

  setLang(l: Lang) {
    this.lang.set(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch {}
  }

  toggle() {
    this.setLang(this.lang() === 'es' ? 'en' : 'es');
  }

  t(key: string, params?: Record<string, string | number>): string {
    let value = dictionaries[this.lang()]?.[key] ?? dictionaries['es']?.[key] ?? key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      });
    }
    return value;
  }
}
