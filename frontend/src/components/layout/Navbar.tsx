import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export function Navbar() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t('Beranda', 'Home'), end: true },
    { to: '/projects', label: t('Portofolio', 'Portfolio'), end: false },
    { to: '/promos', label: t('Promo', 'Promos'), end: false },
    { to: '/about', label: t('Tentang', 'About'), end: false },
  ];

  const isContactActive = location.pathname === '/' && location.hash === '#contact';

  function handleHomeClick() {
    if (location.pathname === '/') {
      if (location.hash) {
        navigate('/', { replace: true });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleContactClick() {
    if (location.pathname === '/') {
      if (location.hash !== '#contact') {
        navigate('/#contact');
      }
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#contact');
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-(--bg-surface)/95 backdrop-blur-xs border-b border-(--border-subtle) transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
        <Link
          to="/"
          onClick={handleHomeClick}
          className="flex items-center focus-visible:rounded-sm shrink-0"
          aria-label={t('Gendigital.id — Kembali ke Beranda', 'Gendigital.id — Back to Home')}
        >
          <img
            src={
              theme === 'dark'
                ? '/brand/logo-horizontal-dark.png'
                : '/brand/logo-horizontal-light.png'
            }
            alt="Gendigital.id"
            className="h-7 sm:h-8 lg:h-9 w-auto object-contain"
          />
        </Link>

        {/* Desktop & Tablet Navigation — Active hanya underline */}
        <nav
          aria-label={t('Navigasi Utama', 'Main Navigation')}
          className="hidden md:flex items-center gap-1 lg:gap-2"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={item.to === '/' ? handleHomeClick : undefined}
              className={({ isActive }) => {
                const active = item.to === '/' ? isActive && !isContactActive : isActive;
                return cn(
                  'relative px-2.5 lg:px-3 py-2 text-xs lg:text-sm font-medium whitespace-nowrap transition-colors duration-150',
                  active
                    ? 'text-(--brand-royal) font-semibold after:content-[""] after:absolute after:left-2.5 after:right-2.5 lg:after:left-3 lg:after:right-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-(--brand-royal)'
                    : 'text-(--text-secondary) hover:text-(--brand-navy)',
                );
              }}
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleContactClick}
            className={cn(
              'relative px-2.5 lg:px-3 py-2 text-xs lg:text-sm font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer',
              isContactActive
                ? 'text-(--brand-royal) font-semibold after:content-[""] after:absolute after:left-2.5 after:right-2.5 lg:after:left-3 lg:after:right-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-(--brand-royal)'
                : 'text-(--text-secondary) hover:text-(--brand-navy)',
            )}
          >
            {t('Kontak', 'Contact')}
          </button>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ThemeToggle />
          <LanguageSwitcher mode="light" />

          <button
            type="button"
            onClick={handleContactClick}
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-(--brand-royal) text-white text-xs font-semibold hover:bg-(--brand-royal-hover) active:translate-y-[0.5px] transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            {t('Konsultasi', 'Consult')}
          </button>
        </div>
      </div>
    </header>
  );
}
