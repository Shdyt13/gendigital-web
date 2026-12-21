import { useId } from 'react';
import { useTheme } from '@/lib/theme';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import './ThemeToggle.css';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useI18n();
  const maskId = useId();
  const isDark = theme === 'dark';

  const labelText = isDark
    ? t('Ubah ke mode terang', 'Switch to light mode')
    : t('Ubah ke mode gelap', 'Switch to dark mode');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      data-mode={theme}
      aria-label={labelText}
      aria-pressed={isDark}
      title={isDark ? t('Mode Terang', 'Light Mode') : t('Mode Gelap', 'Dark Mode')}
      className={cn('gd-theme-btn', className)}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="gd-theme-svg"
      >
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle
            className="gd-theme-svg__mask-cut"
            cx={isDark ? 16.5 : 27}
            cy={isDark ? 8.5 : 4}
            r="7.5"
            fill="black"
          />
        </mask>

        {/* Inti Matahari / Bulan Sabit */}
        <circle
          className="gd-theme-svg__core"
          cx="12"
          cy="12"
          r="8"
          fill="currentColor"
          mask={`url(#${maskId})`}
        />

        {/* 8 Sinar Matahari yang memudar & berputar halus saat berganti ke Bulan */}
        <g
          className="gd-theme-svg__rays"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <line x1="12" y1="1.8" x2="12" y2="3.8" />
          <line x1="12" y1="20.2" x2="12" y2="22.2" />
          <line x1="1.8" y1="12" x2="3.8" y2="12" />
          <line x1="20.2" y1="12" x2="22.2" y2="12" />
          <line x1="4.8" y1="4.8" x2="6.2" y2="6.2" />
          <line x1="17.8" y1="17.8" x2="19.2" y2="19.2" />
          <line x1="17.8" y1="6.2" x2="19.2" y2="4.8" />
          <line x1="4.8" y1="19.2" x2="6.2" y2="17.8" />
        </g>
      </svg>
    </button>
  );
}
