import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({ mode = 'light' }: { mode?: 'light' | 'dark' }) {
  const { locale, setLocale } = useI18n();

  const isDark = mode === 'dark';

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        'inline-flex items-center h-8 p-0.75 rounded-full border font-mono text-[11px] font-semibold shrink-0',
        isDark
          ? 'border-(--border-ink) bg-(--bg-ink-elevated)'
          : 'border-(--border-subtle) bg-(--bg-subtle)',
      )}
    >
      <button
        type="button"
        onClick={() => setLocale('id')}
        aria-pressed={locale === 'id'}
        className={cn(
          'h-full px-2.5 rounded-full inline-flex items-center justify-center transition-colors duration-200 cursor-pointer leading-none',
          locale === 'id'
            ? 'bg-(--brand-navy) text-white'
            : isDark
              ? 'text-slate-400 hover:text-white'
              : 'text-(--text-muted) hover:text-(--text-primary)',
        )}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={cn(
          'h-full px-2.5 rounded-full inline-flex items-center justify-center transition-colors duration-200 cursor-pointer leading-none',
          locale === 'en'
            ? 'bg-(--brand-navy) text-white'
            : isDark
              ? 'text-slate-400 hover:text-white'
              : 'text-(--text-muted) hover:text-(--text-primary)',
        )}
      >
        EN
      </button>
    </div>
  );
}
