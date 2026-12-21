import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { ProjectStatus } from './types';

export type Locale = 'id' | 'en';

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (id: string, en: string) => string;
  statusLabel: (status: ProjectStatus) => string;
}

const STORAGE_KEY = 'gendigital_locale';

const I18nContext = createContext<I18nContextValue | null>(null);

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'id';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === 'en' || saved === 'id') return saved;
  return 'id';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () => setLocaleState((prev) => (prev === 'id' ? 'en' : 'id'));
  const t = (id: string, en: string) => (locale === 'en' ? en : id);

  const statusLabel = (status: ProjectStatus) => {
    if (locale === 'en') {
      if (status === 'completed') return 'Completed';
      if (status === 'in_progress') return 'In Progress';
      return 'Planned';
    }
    if (status === 'completed') return 'Selesai';
    if (status === 'in_progress') return 'Berjalan';
    return 'Direncanakan';
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, toggleLocale, t, statusLabel }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
