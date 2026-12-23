import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ExternalLink,
  Folder,
  Home,
  Image as ImageIcon,
  LogOut,
  Menu,
  Tag,
  X,
} from 'lucide-react';
import { useAdminAuth } from '@/lib/adminAuth';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { InstallShortcutButton } from '@/components/admin/InstallShortcutButton';

export function AdminLayout() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { isAuthenticated, username, logout } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  function handleLogout() {
    logout();
    navigate('/admin/login', { replace: true });
  }

  // Hanya mengelola konten yang tampil di halaman user (Proyek, Promo, Media R2)
  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: Home, end: true },
    { to: '/admin/promos', label: t('Promo', 'Promos'), icon: Tag, end: false },
    { to: '/admin/projects', label: t('Proyek', 'Projects'), icon: Folder, end: false },
    { to: '/admin/media', label: 'Media R2', icon: ImageIcon, end: false },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col bg-(--bg-surface) text-(--text-primary) border-r border-(--border-subtle)">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-(--border-subtle) flex items-center justify-between gap-2">
        <Link to="/admin" className="block">
          <img
            src={
              theme === 'dark'
                ? '/brand/logo-horizontal-dark.png'
                : '/brand/logo-horizontal-light.png'
            }
            alt="Gendigital.id CMS Admin"
            className="h-7 w-auto object-contain"
          />
          <p className="mt-1 text-[11px] font-medium text-(--text-muted)">CMS Admin</p>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label={t('Tutup sidebar', 'Close sidebar')}
          className="lg:hidden p-1.5 rounded-md text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-surface-muted) cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Sidebar Menu */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Admin Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-[#1E6BFF]/10 text-(--brand-royal) font-semibold border border-[#1E6BFF]/25'
                    : 'text-(--text-secondary) hover:text-(--brand-navy) hover:bg-(--bg-subtle) border border-transparent',
                )
              }
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Install Shortcut + User Footer */}
      <div className="p-4 border-t border-(--border-subtle) space-y-3">
        <InstallShortcutButton className="w-full" />

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-(--brand-royal) text-white text-xs font-bold flex items-center justify-center shrink-0">
              {(username ?? 'G').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-(--brand-navy) truncate">
                {username ?? 'Gendigital'}
              </p>
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-[11px] text-(--text-muted) hover:text-(--brand-royal) truncate"
              >
                <span>{t('Lihat Situs', 'View Site')}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </Link>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title={t('Keluar dari Admin', 'Sign out of Admin')}
            aria-label={t('Keluar dari Admin', 'Sign out of Admin')}
            className="p-2 rounded-md text-(--text-muted) hover:text-(--status-danger-fg) hover:bg-(--status-danger-bg) transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-editorial-grid text-(--text-primary) overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen z-20">
        {sidebarContent}
      </aside>

      {/* Tablet Slide Drawer (md..lg) */}
      <AnimatePresence>
        {sidebarOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -32, scale: 0.94, opacity: 0 }}
              animate={{
                x: 0,
                scale: 1,
                opacity: 1,
                transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
              }}
              exit={{
                x: -24,
                scale: 0.95,
                opacity: 0,
                transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
              }}
              className="fixed inset-y-0 left-0 z-50 w-60 origin-top-left lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile & Tablet Topbar */}
        <header className="lg:hidden sticky top-0 z-30 h-15 bg-(--bg-surface)/95 backdrop-blur-xs border-b border-(--border-subtle) px-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t('Buka menu admin', 'Open admin menu')}
              className="hidden md:inline-flex p-2 rounded-md border border-(--border-subtle) text-(--text-primary) hover:bg-(--bg-subtle) cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Link to="/admin" className="min-w-0 shrink">
              <img
                src={
                  theme === 'dark'
                    ? '/brand/logo-horizontal-dark.png'
                    : '/brand/logo-horizontal-light.png'
                }
                alt="Gendigital.id"
                className="h-5.5 sm:h-6 w-auto max-w-34 sm:max-w-none object-contain"
              />
            </Link>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden sm:inline-flex">
              <InstallShortcutButton compact />
            </div>
            <ThemeToggle />
            <LanguageSwitcher mode="light" />
            <button
              type="button"
              onClick={handleLogout}
              title={t('Keluar dari Admin', 'Sign out of Admin')}
              aria-label={t('Keluar dari Admin', 'Sign out of Admin')}
              className="md:hidden p-1.5 rounded-full border border-(--border-subtle) text-(--text-muted) hover:text-(--status-danger-fg) cursor-pointer"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-22 md:pb-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Handphone Bottom Navigation Bar (md:hidden) */}
      <nav
        aria-label={t('Navigasi Bawah Admin', 'Admin Mobile Bottom Navigation')}
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-(--bg-surface)/95 backdrop-blur-sm border-t border-(--border-subtle) pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-16 max-w-lg mx-auto px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors',
                    isActive ? 'text-(--brand-royal) font-semibold' : 'text-(--text-muted)',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 w-7 h-0.5 rounded-full bg-(--brand-royal)"
                      />
                    ) : null}
                    <Icon className="w-4.5 h-4.5" strokeWidth={isActive ? 2.1 : 1.75} />
                    <span className="truncate max-w-full px-1">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
