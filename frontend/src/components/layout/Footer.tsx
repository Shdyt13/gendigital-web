import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { BRAND, buildTelegramDeepLink } from '@/lib/constants';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { LoadingButton } from '@/components/ui/LoadingButton';

export function Footer() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const [quickNote, setQuickNote] = useState('');
  const [sending, setSending] = useState(false);
  const year = new Date().getFullYear();

  function handleQuickSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const link = buildTelegramDeepLink({
      message:
        quickNote.trim() ||
        t('Halo, saya ingin konsultasi proyek.', 'Hello, I would like to discuss a project.'),
    });
    window.open(link, '_blank', 'noopener,noreferrer');
    setQuickNote('');
    window.setTimeout(() => setSending(false), 500);
  }

  return (
    <footer className="bg-(--bg-subtle) text-(--text-secondary) border-t border-(--border-subtle)">
      {/* Tampilan Mobile: Ringkas & padat */}
      <div className="md:hidden px-4 py-5 space-y-3">
        <img
          src={
            theme === 'dark'
              ? '/brand/logo-horizontal-dark.png'
              : '/brand/logo-horizontal-light.png'
          }
          alt="Gendigital.id — Solusi Aplikasi Digital"
          className="h-6 w-auto object-contain"
        />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <a
            href={BRAND.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-(--brand-royal) hover:underline"
          >
            Telegram ({BRAND.telegramHandle})
          </a>
          <a
            href={BRAND.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-(--brand-royal) transition-colors"
          >
            Instagram
          </a>
          <a
            href={BRAND.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-(--brand-royal) transition-colors"
          >
            TikTok
          </a>
          <Link to="/terms" className="hover:text-(--brand-royal) transition-colors">
            {t('Syarat Layanan', 'Terms')}
          </Link>
          <Link to="/privacy" className="hover:text-(--brand-royal) transition-colors">
            {t('Privasi', 'Privacy')}
          </Link>
        </div>

        <div className="pt-2.5 border-t border-(--border-subtle) text-[11px] text-(--text-muted)">
          &copy; {year}{' '}
          <strong className="font-semibold text-(--brand-navy)">Gendigital.id</strong> —{' '}
          <span className="tracking-[0.16em] text-[10px] uppercase">{BRAND.tagline}</span>
        </div>
      </div>

      {/* Tampilan Tablet & Desktop: Lengkap */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="grid grid-cols-12 gap-6 pb-5 border-b border-(--border-subtle)">
          <div className="col-span-5">
            <img
              src={
                theme === 'dark'
                  ? '/brand/logo-horizontal-dark.png'
                  : '/brand/logo-horizontal-light.png'
              }
              alt="Gendigital.id — Solusi Aplikasi Digital"
              className="h-7 w-auto object-contain"
            />
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-(--text-secondary)">
              {t(
                'Solusi aplikasi digital, sistem informasi, AI/Computer Vision, dan otomasi untuk UMKM, bisnis, dan tim operasional di Indonesia.',
                'Digital applications, business systems, AI/Computer Vision, and automation for SMEs and operational teams.',
              )}
            </p>
            <form onSubmit={handleQuickSubmit} className="mt-3 flex max-w-sm gap-2">
              <input
                type="text"
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                placeholder={t('Tulis kebutuhan singkat Anda...', 'Write a quick project note...')}
                className="flex-1 min-w-0 px-3.5 py-1.5 rounded-full border border-(--border-strong) bg-(--bg-surface) text-xs text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--brand-royal) focus:outline-none"
              />
              <LoadingButton
                type="submit"
                loading={sending}
                loadingText={t('Membuka...', 'Opening...')}
                className="px-4 py-1.5 rounded-full bg-(--brand-royal) text-white text-xs font-semibold hover:bg-(--brand-royal-hover) shrink-0"
              >
                {t('Kirim', 'Send')}
              </LoadingButton>
            </form>
          </div>

          <div className="col-span-2">
            <h2 className="text-xs font-bold text-(--brand-navy)">
              {t('Tautan Utama', 'Main Links')}
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li>
                <Link to="/about" className="hover:text-(--brand-royal) transition-colors">
                  {t('Tentang Kami', 'About Us')}
                </Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-(--brand-royal) transition-colors">
                  {t('Portofolio', 'Portfolio')}
                </Link>
              </li>
              <li>
                <Link to="/promos" className="hover:text-(--brand-royal) transition-colors">
                  {t('Promo', 'Promos')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-3">
            <h2 className="text-xs font-bold text-(--brand-navy)">
              {t('Media Sosial', 'Social Media')}
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li>
                <a
                  href={BRAND.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-(--brand-royal) transition-colors"
                >
                  Telegram ({BRAND.telegramHandle})
                </a>
              </li>
              <li>
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-(--brand-royal) transition-colors"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href={BRAND.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-(--brand-royal) transition-colors"
                >
                  TikTok
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-2">
            <h2 className="text-xs font-bold text-(--brand-navy)">
              {t('Legal', 'Legal')}
            </h2>
            <ul className="mt-2 space-y-1.5 text-xs">
              <li>
                <Link to="/terms" className="hover:text-(--brand-royal) transition-colors">
                  {t('Syarat Layanan', 'Terms of Service')}
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-(--brand-royal) transition-colors">
                  {t('Kebijakan Privasi', 'Privacy Policy')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between gap-2 text-xs text-(--text-muted)">
          <span>
            &copy; {year}{' '}
            <strong className="font-semibold text-(--brand-navy)">Gendigital.id</strong> —{' '}
            <span className="tracking-[0.2em] text-[10px] uppercase">{BRAND.tagline}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
