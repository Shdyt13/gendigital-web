import { useMemo, useState, type DragEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  useAdminDashboard,
  useAdminMedia,
  useAdminProjects,
  useAdminPromos,
  useMediaMutations,
  useProjectMutations,
  usePromoMutations,
} from '@/lib/adminQueries';
import { useI18n } from '@/lib/i18n';
import { IMAGE_ACCEPT_ATTR, validateImageFile } from '@/lib/validation';
import type { ProjectStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { InstallShortcutButton } from '@/components/admin/InstallShortcutButton';
import { RollingNumber } from '@/components/ui/RollingNumber';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ErrorState } from '@/components/ui/StateBlocks';
import { ValidationAlert } from '@/components/ui/ValidationAlert';

export function AdminDashboardPage() {
  const { locale, t } = useI18n();
  const navigate = useNavigate();

  const dashboardQuery = useAdminDashboard();
  const projectsQuery = useAdminProjects();
  const promosQuery = useAdminPromos();
  const mediaQuery = useAdminMedia();

  const promoMutations = usePromoMutations();
  const projectMutations = useProjectMutations();
  const mediaMutations = useMediaMutations();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [dragActive, setDragActive] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const stats = dashboardQuery.data?.stats;

  const statCards = [
    {
      title: t('Proyek Selesai', 'Completed'),
      value: stats?.completed_projects ?? 0,
      subtitle: t('Total proyek selesai', 'Total shipped projects'),
    },
    {
      title: t('Berjalan', 'In Progress'),
      value: stats?.in_progress_projects ?? 0,
      subtitle: t('Sedang dikembangkan', 'Currently in build'),
    },
    {
      title: t('Rencana', 'Planned'),
      value: stats?.planned_projects ?? 0,
      subtitle: t('Perencanaan proyek', 'Upcoming builds'),
    },
    {
      title: t('Promo Aktif', 'Active Promos'),
      value: stats?.active_promos ?? 0,
      subtitle: t('Sedang ditayangkan', 'Currently live'),
    },
  ];

  // Gabungkan Proyek + Promo yang tampil di halaman user
  const unifiedRows = useMemo(() => {
    const q = search.trim().toLowerCase();

    const projectRows = (projectsQuery.data ?? []).map((p) => ({
      kind: 'project' as const,
      id: p.id,
      title: p.title,
      category: p.category,
      status: p.status,
      thumbnail: p.thumbnail_url,
      isPublic: p.is_public !== 0,
      rawProject: p,
    }));

    const promoRows = (promosQuery.data ?? []).map((pr) => ({
      kind: 'promo' as const,
      id: pr.id,
      title: pr.title,
      category: 'Promo',
      status: (pr.is_active === 1 ? 'completed' : 'planned') as ProjectStatus,
      thumbnail: pr.banner_url,
      isPublic: pr.is_active === 1,
      rawPromo: pr,
    }));

    return [...projectRows, ...promoRows].filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false;
      if (q && !`${row.title} ${row.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [projectsQuery.data, promosQuery.data, search, statusFilter]);

  async function handleToggleRowPublic(row: (typeof unifiedRows)[number]) {
    const rowKey = `${row.kind}-${row.id}`;
    if (togglingKey === rowKey) return;
    setTogglingKey(rowKey);
    try {
      if (row.kind === 'promo') {
        await promoMutations.update.mutateAsync({
          id: row.rawPromo.id,
          input: {
            title: row.rawPromo.title,
            description: row.rawPromo.description,
            banner_url: row.rawPromo.banner_url,
            cta_link: row.rawPromo.cta_link,
            start_date: row.rawPromo.start_date,
            end_date: row.rawPromo.end_date,
            is_active: row.isPublic ? 0 : 1,
          },
        });
      } else {
        await projectMutations.update.mutateAsync({
          id: row.rawProject.id,
          input: {
            slug: row.rawProject.slug,
            title: row.rawProject.title,
            summary: row.rawProject.summary,
            category: row.rawProject.category,
            status: row.rawProject.status,
            tech_stack: row.rawProject.tech_stack,
            thumbnail_url: row.rawProject.thumbnail_url,
            demo_url: row.rawProject.demo_url,
            is_public: row.isPublic ? 0 : 1,
          },
        });
      }
    } finally {
      setTogglingKey(null);
    }
  }

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    setUploadErrors([]);
    setUploadSuccess(null);

    const check = validateImageFile(file, locale);
    if (!check.valid) {
      setUploadErrors(check.errors);
      return;
    }

    try {
      const uploaded = await mediaMutations.upload.mutateAsync(file);
      setUploadSuccess(
        t(
          `Berhasil mengunggah "${file.name}" (${uploaded.url}).`,
          `Successfully uploaded "${file.name}" (${uploaded.url}).`,
        ),
      );
    } catch (err) {
      setUploadErrors([
        err instanceof Error
          ? err.message
          : t('Gagal mengunggah gambar. Coba lagi.', 'Failed to upload image. Please try again.'),
      ]);
    }
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFileUpload(file);
  }

  const filterTabs: Array<{ value: 'all' | ProjectStatus; label: string }> = [
    { value: 'all', label: t('Semua', 'All') },
    { value: 'completed', label: t('Selesai', 'Done') },
    { value: 'in_progress', label: t('Berjalan', 'Active') },
    { value: 'planned', label: t('Rencana', 'Planned') },
  ];

  return (
    <div className="space-y-6">
      {/* 1. HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
            {t('Dashboard Admin', 'Admin Dashboard')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-(--text-muted)">
            {t('Sistem Manajemen Konten Gendigital.id', 'Gendigital.id Content Management System')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggle />
            <LanguageSwitcher mode="light" />
            <InstallShortcutButton />
          </div>
          <div className="sm:hidden">
            <InstallShortcutButton compact />
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-(--border-subtle) bg-(--bg-surface) text-xs font-medium text-(--text-secondary)">
            <ShieldCheck className="w-3.5 h-3.5 text-(--brand-royal)" strokeWidth={1.75} />
            Cloudflare Access
          </span>
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-(--brand-royal) text-white text-xs font-semibold hover:bg-(--brand-royal-hover) transition-colors"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            {t('Tambah Data', 'Add Data')}
          </Link>
        </div>
      </div>

      {dashboardQuery.isError ? (
        <ErrorState
          title={t('Gagal memuat ringkasan dashboard', 'Failed to load dashboard')}
          onRetry={() => dashboardQuery.refetch()}
        />
      ) : null}

      {/* 2. 4 KARTU STATISTIK */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((card) => (
          <div key={card.title} className="card-elevated p-4 sm:p-5">
            <p className="text-xs font-semibold text-(--brand-navy)">{card.title}</p>
            <div className="mt-2">
              {dashboardQuery.isLoading ? (
                <div className="h-8 w-12 rounded-sm bg-(--bg-surface-muted) animate-pulse" />
              ) : (
                <RollingNumber
                  value={card.value}
                  className="text-2xl sm:text-3xl font-extrabold text-(--brand-navy)"
                />
              )}
            </div>
            <p className="mt-1 text-[11px] text-(--text-muted)">{card.subtitle}</p>
          </div>
        ))}
      </div>

      {/* 3. MANAJEMEN PROYEK & PROMO */}
      <section className="card-elevated p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-(--brand-navy)">
              {t('Manajemen Proyek & Promo', 'Projects & Promos Management')}
            </h2>
            <span className="font-mono-tabular text-xs text-(--text-muted)">
              {unifiedRows.length} item
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-(--text-muted) absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('Cari proyek atau promo...', 'Search projects or promos...')}
                className="w-full pl-9 pr-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-subtle) text-xs text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--brand-royal) focus:bg-(--bg-surface) focus:outline-none transition-colors"
              />
            </div>

            <div className="grid grid-cols-4 sm:inline-flex items-center p-1 rounded-full border border-(--border-subtle) bg-(--bg-subtle) w-full sm:w-auto sm:self-start">
              {filterTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={cn(
                    'px-2 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-colors cursor-pointer text-center truncate',
                    statusFilter === tab.value
                      ? 'bg-(--brand-royal) text-white font-semibold'
                      : 'text-(--text-secondary) hover:text-(--brand-navy)',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tampilan Mobile: Kartu Ringkas Tanpa Scroll Horizontal */}
          <div className="md:hidden divide-y divide-(--border-subtle)">
            {unifiedRows.map((row) => (
              <div key={`${row.kind}-${row.id}`} className="py-3.5 first:pt-1 last:pb-0 space-y-2.5">
                <div className="flex items-start gap-3">
                  {row.thumbnail ? (
                    <img
                      src={row.thumbnail}
                      alt={row.title}
                      className="w-10 h-10 rounded-md object-cover border border-(--border-subtle) shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-md bg-(--bg-surface-muted) border border-(--border-subtle) flex items-center justify-center font-mono text-[10px] text-(--text-muted) shrink-0">
                      {row.kind === 'promo' ? 'PR' : 'PJ'}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-(--text-primary) leading-snug wrap-break-word">
                      {row.title}
                    </p>
                    <p className="mt-0.5 text-xs text-(--text-muted) truncate">{row.category}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={row.status} />
                    <button
                      type="button"
                      role="switch"
                      aria-checked={row.isPublic}
                      aria-label={t(
                        `Ubah visibilitas publik ${row.title}`,
                        `Toggle public visibility for ${row.title}`,
                      )}
                      disabled={togglingKey === `${row.kind}-${row.id}`}
                      onClick={() => void handleToggleRowPublic(row)}
                      className={cn(
                        'relative inline-flex h-5 w-9 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait',
                        row.isPublic
                          ? 'bg-(--brand-royal) border-(--brand-royal)'
                          : 'bg-(--bg-surface-muted) border-(--border-strong)',
                      )}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                        className={cn(
                          'inline-block h-3.5 w-3.5 rounded-full bg-white',
                          row.isPublic ? 'translate-x-4' : 'translate-x-0.5',
                        )}
                      />
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(row.kind === 'promo' ? '/admin/promos' : '/admin/projects')
                      }
                      className="p-2 rounded-md border border-(--border-subtle) text-(--text-secondary) hover:text-(--brand-royal) cursor-pointer"
                      aria-label={t('Edit item', 'Edit item')}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingKey === `${row.kind}-${row.id}`}
                      aria-busy={deletingKey === `${row.kind}-${row.id}` || undefined}
                      onClick={async () => {
                        if (!window.confirm(t('Hapus item ini?', 'Delete this item?'))) return;
                        const rowKey = `${row.kind}-${row.id}`;
                        setDeletingKey(rowKey);
                        try {
                          if (row.kind === 'promo') {
                            await promoMutations.remove.mutateAsync(row.id);
                          } else {
                            await projectMutations.remove.mutateAsync(row.id);
                          }
                        } finally {
                          setDeletingKey(null);
                        }
                      }}
                      className="p-2 rounded-md border border-(--border-subtle) text-(--text-secondary) hover:text-(--status-danger-fg) disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      aria-label={t('Hapus item', 'Delete item')}
                    >
                      {deletingKey === `${row.kind}-${row.id}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {unifiedRows.length === 0 ? (
              <p className="py-6 text-center text-xs text-(--text-muted)">
                {t('Tidak ada data yang cocok.', 'No matching entries.')}
              </p>
            ) : null}
          </div>

          {/* Tampilan Tablet & Desktop: Tabel Lengkap */}
          <div className="hidden md:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-y border-(--border-subtle) text-[11px] font-semibold text-(--text-muted)">
                  <th className="py-2.5 pr-3 w-14">Media</th>
                  <th className="py-2.5 px-3">{t('Nama Proyek / Promo', 'Project / Promo Name')}</th>
                  <th className="py-2.5 px-3">{t('Kategori', 'Category')}</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">{t('Publik', 'Public')}</th>
                  <th className="py-2.5 pl-3 text-right">{t('Aksi', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-subtle) text-sm">
                {unifiedRows.map((row) => (
                  <tr
                    key={`${row.kind}-${row.id}`}
                    className="hover:bg-(--bg-subtle)/60 transition-colors"
                  >
                    <td className="py-3 pr-3">
                      {row.thumbnail ? (
                        <img
                          src={row.thumbnail}
                          alt={row.title}
                          className="w-9 h-9 rounded-md object-cover border border-(--border-subtle)"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-md bg-(--bg-surface-muted) border border-(--border-subtle) flex items-center justify-center font-mono text-[10px] text-(--text-muted)">
                          {row.kind === 'promo' ? 'PR' : 'PJ'}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 font-medium text-(--text-primary)">{row.title}</td>
                    <td className="py-3 px-3 text-xs text-(--text-secondary) whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={row.isPublic}
                        aria-label={t(
                          `Ubah visibilitas publik ${row.title}`,
                          `Toggle public visibility for ${row.title}`,
                        )}
                        disabled={togglingKey === `${row.kind}-${row.id}`}
                        onClick={() => void handleToggleRowPublic(row)}
                        className={cn(
                          'relative inline-flex h-5 w-9 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait',
                          row.isPublic
                            ? 'bg-(--brand-royal) border-(--brand-royal)'
                            : 'bg-(--bg-surface-muted) border-(--border-strong)',
                        )}
                      >
                        <motion.span
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                          className={cn(
                            'inline-block h-3.5 w-3.5 rounded-full bg-white',
                            row.isPublic ? 'translate-x-4' : 'translate-x-0.5',
                          )}
                        />
                      </button>
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(row.kind === 'promo' ? '/admin/promos' : '/admin/projects')
                          }
                          className="p-1.5 rounded-sm text-(--text-secondary) hover:text-(--brand-royal) hover:bg-(--bg-subtle) cursor-pointer"
                          aria-label={t('Edit item', 'Edit item')}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingKey === `${row.kind}-${row.id}`}
                          aria-busy={deletingKey === `${row.kind}-${row.id}` || undefined}
                          onClick={async () => {
                            if (!window.confirm(t('Hapus item ini?', 'Delete this item?'))) return;
                            const rowKey = `${row.kind}-${row.id}`;
                            setDeletingKey(rowKey);
                            try {
                              if (row.kind === 'promo') {
                                await promoMutations.remove.mutateAsync(row.id);
                              } else {
                                await projectMutations.remove.mutateAsync(row.id);
                              }
                            } finally {
                              setDeletingKey(null);
                            }
                          }}
                          className="p-1.5 rounded-sm text-(--text-secondary) hover:text-(--status-danger-fg) hover:bg-(--status-danger-bg) disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          aria-label={t('Hapus item', 'Delete item')}
                        >
                          {deletingKey === `${row.kind}-${row.id}` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {unifiedRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-(--text-muted)">
                      {t('Tidak ada data yang cocok.', 'No matching entries.')}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. UPLOAD MEDIA R2 CEPAT (Thumbnail Proyek & Banner Promo) */}
      <section className="card-elevated p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-(--brand-navy)">
              Upload Media R2
            </h2>
            <p className="mt-0.5 text-xs text-(--text-muted)">
              {t(
                'Unggah thumbnail proyek dan banner promo ke penyimpanan Cloudflare R2.',
                'Upload project thumbnails and promo banners directly to Cloudflare R2.',
              )}
            </p>
          </div>
          <Link
            to="/admin/media"
            className="text-xs font-semibold text-(--brand-royal) hover:underline shrink-0"
          >
            {t('Buka Pustaka Media →', 'Open Media Library →')}
          </Link>
        </div>

        <ValidationAlert
          variant="error"
          messages={uploadErrors}
          onDismiss={() => setUploadErrors([])}
          className="mt-3"
        />
        {uploadSuccess ? (
          <ValidationAlert
            variant="success"
            messages={[uploadSuccess]}
            onDismiss={() => setUploadSuccess(null)}
            className="mt-3"
          />
        ) : null}

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={cn(
              'lg:col-span-5 flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed p-6 text-center cursor-pointer transition-colors',
              dragActive
                ? 'border-(--brand-royal) bg-[#1E6BFF]/5'
                : 'border-(--border-strong) bg-(--bg-subtle) hover:border-(--brand-royal)',
            )}
          >
            {mediaMutations.upload.isPending ? (
              <Loader2 className="w-5 h-5 text-(--brand-royal) animate-spin" />
            ) : (
              <Upload className="w-5 h-5 text-(--brand-royal)" strokeWidth={1.75} />
            )}
            <span className="text-xs font-semibold text-(--brand-navy)">
              {t('Tarik file gambar ke sini atau klik untuk unggah', 'Drag & drop image here or click to upload')}
            </span>
            <span className="text-[11px] text-(--text-muted)">
              {t(
                'PNG, JPG, WEBP, GIF, AVIF · Proyek 16:10 (1280×800 px) · Promo 4:3 (1200×900 px)',
                'PNG, JPG, WEBP, GIF, AVIF · Project 16:10 (1280×800 px) · Promo 4:3 (1200×900 px)',
              )}
            </span>
            <input
              type="file"
              accept={IMAGE_ACCEPT_ATTR}
              className="hidden"
              onChange={(e) => {
                void handleFileUpload(e.target.files?.[0]);
                e.currentTarget.value = '';
              }}
            />
          </label>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 content-center">
            {(mediaQuery.data ?? []).slice(0, 3).map((item) => (
              <div key={item.key} className="min-w-0">
                <div className="aspect-16/10 rounded-md border border-(--border-subtle) bg-(--bg-subtle) overflow-hidden">
                  <img src={item.url} alt={item.key} className="w-full h-full object-cover" />
                </div>
                <p className="mt-1 font-mono text-[10px] text-(--text-muted) truncate">
                  {item.key.split('/').pop()}
                </p>
              </div>
            ))}
            {(mediaQuery.data?.length ?? 0) === 0 ? (
              <div className="col-span-2 sm:col-span-3 rounded-lg border border-(--border-subtle) bg-(--bg-subtle) p-6 text-center">
                <p className="text-xs text-(--text-muted)">
                  {t(
                    'Preview gambar yang diunggah ke R2 akan tampil langsung di sini.',
                    'Uploaded R2 image previews will appear right here.',
                  )}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
