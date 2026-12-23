import { lazy, Suspense } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useI18n } from '@/lib/i18n';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { HomePage } from '@/pages/HomePage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { PromosPage } from '@/pages/PromosPage';
import { AboutPage } from '@/pages/AboutPage';
import { TermsOfServicePage } from '@/pages/TermsOfServicePage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { RouteSeoManager } from '@/components/seo/SeoManager';

const AdminLayout = lazy(() =>
  import('@/components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const AdminLoginPage = lazy(() =>
  import('@/pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const AdminPromosPage = lazy(() =>
  import('@/pages/admin/AdminPromosPage').then((m) => ({ default: m.AdminPromosPage })),
);
const AdminProjectsPage = lazy(() =>
  import('@/pages/admin/AdminProjectsPage').then((m) => ({ default: m.AdminProjectsPage })),
);
const AdminMediaPage = lazy(() =>
  import('@/pages/admin/AdminMediaPage').then((m) => ({ default: m.AdminMediaPage })),
);

function AdminFallback() {
  return (
    <div className="min-h-screen bg-(--bg-subtle) flex items-center justify-center p-6">
      <div className="font-mono text-xs uppercase tracking-[0.18em] text-(--text-muted)">
        MEMUAT PANEL ADMIN...
      </div>
    </div>
  );
}

function NotFoundPage() {
  const { t } = useI18n();
  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-(--text-muted)">
        ERROR 404
      </p>
      <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
        {t('Halaman tidak ditemukan.', 'Page not found.')}
      </h1>
      <p className="mt-3 text-sm text-(--text-secondary)">
        {t(
          'Tautan yang Anda buka mungkin telah dipindahkan atau tidak tersedia.',
          'The link you followed may have been moved or is no longer available.',
        )}
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center px-5 py-2.5 rounded-full bg-(--brand-royal) text-white text-sm font-semibold hover:bg-(--brand-royal-hover) transition-colors"
      >
        {t('Kembali ke Beranda', 'Back to Home')}
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <>
      <RouteSeoManager />
      <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/promos" element={<PromosPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/terms" element={<TermsOfServicePage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/roadmap" element={<Navigate to="/projects" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<AdminFallback />}>
            <AdminLoginPage />
          </Suspense>
        }
      />

      <Route
        path="/admin"
        element={
          <Suspense fallback={<AdminFallback />}>
            <AdminLayout />
          </Suspense>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="promos" element={<AdminPromosPage />} />
        <Route path="projects" element={<AdminProjectsPage />} />
        <Route path="media" element={<AdminMediaPage />} />
        <Route path="roadmaps" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
    </>
  );
}
