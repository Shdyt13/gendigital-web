import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { FolderKanban, Home, Info, Send, Tag } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export function MobileBottomNav() {
  const { t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();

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

  const navItems = [
    { to: '/', label: t('Beranda', 'Home'), icon: Home, end: true },
    { to: '/projects', label: t('Portofolio', 'Projects'), icon: FolderKanban, end: false },
    { to: '/promos', label: t('Promo', 'Promos'), icon: Tag, end: false },
    { to: '/about', label: t('Tentang', 'About'), icon: Info, end: false },
  ];

  return (
    <nav
      aria-label={t('Navigasi Bawah Ponsel', 'Mobile Bottom Navigation')}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-(--bg-surface)/95 backdrop-blur-sm border-t border-(--border-subtle) pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={item.to === '/' ? handleHomeClick : undefined}
              className={({ isActive }) => {
                const active = item.to === '/' ? isActive && !isContactActive : isActive;
                return cn(
                  'relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors',
                  active ? 'text-(--brand-royal) font-semibold' : 'text-(--text-muted)',
                );
              }}
            >
              {({ isActive }) => {
                const active = item.to === '/' ? isActive && !isContactActive : isActive;
                return (
                  <>
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 w-7 h-0.5 rounded-full bg-(--brand-royal)"
                      />
                    ) : null}
                    <Icon className="w-4.5 h-4.5" strokeWidth={active ? 2.1 : 1.75} />
                    <span className="truncate max-w-full px-0.5">{item.label}</span>
                  </>
                );
              }}
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={handleContactClick}
          className={cn(
            'relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors cursor-pointer',
            isContactActive ? 'text-(--brand-royal) font-semibold' : 'text-(--text-muted)',
          )}
        >
          {isContactActive ? (
            <span
              aria-hidden="true"
              className="absolute top-0 w-7 h-0.5 rounded-full bg-(--brand-royal)"
            />
          ) : null}
          <Send className="w-4.5 h-4.5" strokeWidth={isContactActive ? 2.1 : 1.75} />
          <span className="truncate max-w-full px-0.5">{t('Kontak', 'Contact')}</span>
        </button>
      </div>
    </nav>
  );
}
