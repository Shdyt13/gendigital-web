import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { useAdminAuth } from '@/lib/adminAuth';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { LoadingButton } from '@/components/ui/LoadingButton';

export function AdminLoginPage() {
  const { t } = useI18n();
  const { theme } = useTheme();
  const { isAuthenticated, login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from =
    (location.state as { from?: string } | null)?.from &&
    (location.state as { from?: string }).from?.startsWith('/admin')
      ? (location.state as { from?: string }).from!
      : '/admin';

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!username.trim() || !password) {
      setError(
        t(
          'Masukkan username dan password admin terlebih dahulu.',
          'Please enter both admin username and password.',
        ),
      );
      return;
    }

    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 260));

    const ok = login(username, password, remember);
    if (!ok) {
      setSubmitting(false);
      setError(
        t(
          'Username atau password tidak sesuai. Periksa kembali kredensial Anda.',
          'Invalid username or password. Please check your credentials.',
        ),
      );
      return;
    }

    navigate(from, { replace: true });
  }

  return (
    <div className="min-h-svh relative bg-editorial-grid text-(--text-primary) flex flex-col">
      <div aria-hidden="true" className="fixed inset-0 bg-faded-grid-overlay z-0" />

      {/* Top utility bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--text-secondary) hover:text-(--brand-royal) transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{t('Kembali ke Beranda', 'Back to Home')}</span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher mode="light" />
        </div>
      </header>

      {/* Main centered login card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md card-elevated p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <img
              src={
                theme === 'dark'
                  ? '/brand/logo-horizontal-dark.png'
                  : '/brand/logo-horizontal-light.png'
              }
              alt="Gendigital.id"
              className="h-8 w-auto object-contain"
            />
            <span className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#1E6BFF]/25 bg-[#1E6BFF]/8 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-(--brand-royal)">
              <ShieldCheck className="w-3 h-3" strokeWidth={1.75} />
              CMS Admin Access
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
              {t('Masuk Panel Admin', 'Admin Panel Sign In')}
            </h1>
            <p className="mt-1 text-xs text-(--text-muted)">
              {t(
                'Kelola proyek portofolio, promo aktif, dan media R2 Gendigital.id.',
                'Manage Gendigital.id portfolio projects, active promos, and R2 media.',
              )}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-(--status-danger-border) bg-(--status-danger-bg) px-3.5 py-2.5 text-xs text-(--status-danger-fg)"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            ) : null}

            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-(--brand-navy) mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 text-(--text-muted) absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  id="admin-username"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t('Masukkan username admin', 'Enter admin username')}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-(--border-subtle) bg-(--bg-subtle) text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--brand-royal) focus:bg-(--bg-surface) focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-(--brand-navy) mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-(--text-muted) absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('Masukkan password admin', 'Enter admin password')}
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-(--border-subtle) bg-(--bg-subtle) text-sm text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--brand-royal) focus:bg-(--bg-surface) focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? t('Sembunyikan password', 'Hide password')
                      : t('Lihat password', 'Show password')
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-(--text-muted) hover:text-(--brand-royal) cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-(--text-secondary) cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded-xs border-(--border-strong) accent-[#1E6BFF]"
              />
              <span>{t('Ingat sesi di perangkat ini', 'Keep me signed in on this device')}</span>
            </label>

            <LoadingButton
              type="submit"
              loading={submitting}
              loadingText={t('Memverifikasi...', 'Signing in...')}
              className="w-full py-2.5 px-4 rounded-full bg-(--brand-royal) text-white text-sm font-semibold hover:bg-(--brand-royal-hover)"
            >
              {t('Masuk ke Dashboard Admin', 'Sign In to Admin Dashboard')}
            </LoadingButton>
          </form>

          <div className="mt-6 pt-4 border-t border-(--border-subtle) text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-(--text-muted)">
              Gendigital.id • Protected CMS
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
