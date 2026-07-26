import { app } from 'electron';
import {
  resolveLocale,
  translate,
  intlLocale,
  type Locale,
  type MessageKey,
  type MessageParams,
} from '../shared/i18n';
import { getStoredLocale, setStoredLocale } from './vault/settings';

let cached: Locale | null = null;

/** 저장된 설정이 없으면 시스템 언어를 따라간다. */
export function getLocale(): Locale {
  if (!cached) {
    cached = resolveLocale(getStoredLocale() ?? app.getLocale());
  }
  return cached;
}

export function setLocale(locale: string): Locale {
  cached = resolveLocale(locale);
  setStoredLocale(cached);
  return cached;
}

export function t(key: MessageKey, params?: MessageParams): string {
  return translate(getLocale(), key, params);
}

export function currentIntlLocale(): string {
  return intlLocale(getLocale());
}
