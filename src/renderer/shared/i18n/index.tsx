import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  DEFAULT_LOCALE,
  intlLocale,
  translate,
  type Locale,
  type MessageKey,
  type MessageParams,
} from '@/shared/i18n';

export type { Locale, MessageKey } from '@/shared/i18n';
export { LOCALES, LOCALE_NAMES } from '@/shared/i18n';

export type TranslateFn = (key: MessageKey, params?: MessageParams) => string;

interface I18nContextValue {
  locale: Locale;
  /** Intl에 넘길 태그 — 날짜·시간 포맷용. */
  intl: string;
  t: TranslateFn;
  setLocale: (locale: Locale) => Promise<void>;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale | null>(null);

  useEffect(() => {
    window.api.settings
      .getLocale()
      .then(setLocaleState)
      // 언어를 못 읽었다고 앱이 빈 화면에 머물면 안 된다. 기본 언어로 계속 그린다.
      .catch((error: unknown) => {
        console.error('Failed to load locale', error);
        setLocaleState(DEFAULT_LOCALE);
      });
  }, []);

  const setLocale = useCallback(async (next: Locale) => {
    // 실패해도 화면은 바꿔둔다. 다음 실행 때 저장된 값으로 되돌아갈 뿐이다.
    setLocaleState(next);
    try {
      const applied = await window.api.settings.setLocale(next);
      setLocaleState(applied);
    } catch (error) {
      console.error('Failed to persist locale', error);
    }
  }, []);

  const value = useMemo<I18nContextValue>(() => {
    const active = locale ?? DEFAULT_LOCALE;
    return {
      locale: active,
      intl: intlLocale(active),
      t: (key, params) => translate(active, key, params),
      setLocale,
    };
  }, [locale, setLocale]);

  // 언어를 읽어오기 전에 그리면 기본 언어가 잠깐 보였다가 바뀐다.
  if (locale === null) return null;

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}

export function useT(): TranslateFn {
  return useI18n().t;
}

export function useLocale() {
  const { locale, intl, setLocale } = useI18n();
  return { locale, intl, setLocale };
}
