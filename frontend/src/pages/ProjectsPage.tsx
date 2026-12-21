import { useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup } from 'motion/react';
import { usePublicProjects } from '@/lib/queries';
import { useI18n } from '@/lib/i18n';
import {
  matchesPortfolioCategory,
  type PortfolioCategoryFilter,
} from '@/lib/projectCatalog';
import type { ProjectStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PixelMark } from '@/components/ui/PixelMark';
import { ProjectCardSkeleton } from '@/components/ui/Skeleton';
import { EmptyState, ErrorState } from '@/components/ui/StateBlocks';
import { ProjectCard } from '@/components/sections/ProjectCard';

export function ProjectsPage() {
  const { t } = useI18n();
  const [category, setCategory] = useState<PortfolioCategoryFilter>('all');
  const [status, setStatus] = useState<'all' | ProjectStatus>('all');

  const allProjectsQuery = usePublicProjects();

  const categoryOptions: Array<{ value: PortfolioCategoryFilter; label: string }> = [
    { value: 'all', label: t('Semua', 'All') },
    { value: 'web-app', label: 'Web App' },
    { value: 'ai-cv', label: 'AI / Computer Vision' },
    { value: 'automation', label: 'Automation' },
  ];

  const filteredProjects = useMemo(() => {
    const items = allProjectsQuery.data ?? [];
    return items.filter((p) => {
      if (!matchesPortfolioCategory(p, category)) return false;
      if (status !== 'all' && p.status !== status) return false;
      return true;
    });
  }, [allProjectsQuery.data, category, status]);

  const hasFilter = status !== 'all' || category !== 'all';

  return (
    <section>
      <div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-4">
          <div className="flex items-center gap-2.5">
            <PixelMark mode="light" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-(--text-muted)">
              {t('KATALOG PORTOFOLIO', 'PORTFOLIO CATALOG')}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-(--brand-navy)">
            {t('Portofolio Proyek Gendigital.id', 'Gendigital.id Project Portfolio')}
          </h1>
          <p className="mt-3 text-base text-(--text-secondary) max-w-[64ch] leading-relaxed">
            {t(
              'Produk resmi Gendigital.id serta studi kasus kapabilitas pengembangan Web App, AI/Computer Vision, dan otomasi sistem.',
              'Official Gendigital.id products alongside curated engineering capabilities across Web Apps, AI/Computer Vision, and system automation.',
            )}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-(--border-subtle)">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={t('Filter kategori', 'Filter category')}
          >
            {categoryOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setCategory(opt.value)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer',
                  category === opt.value
                    ? 'bg-(--brand-royal) text-white border-(--brand-royal)'
                    : 'bg-(--bg-surface) text-(--text-secondary) border-(--border-subtle) hover:border-(--brand-royal) hover:text-(--brand-royal)',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="status-filter"
              className="font-mono text-[11px] uppercase tracking-[0.12em] text-(--text-muted)"
            >
              Status:
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'all' | ProjectStatus)}
              className="px-3 py-1.5 rounded-md border border-(--border-subtle) bg-(--bg-surface) text-xs font-medium text-(--text-primary) focus:border-(--brand-royal) focus:outline-none"
            >
              <option value="all">{t('Semua Status', 'All Status')}</option>
              <option value="completed">{t('Selesai', 'Completed')}</option>
              <option value="in_progress">{t('Berjalan', 'In Progress')}</option>
              <option value="planned">{t('Direncanakan', 'Planned')}</option>
            </select>
            <span className="font-mono-tabular text-xs text-(--text-muted) ml-2">
              {filteredProjects.length} {t('proyek', 'projects')}
            </span>
          </div>
        </div>

        <div className="mt-8">
          {allProjectsQuery.isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <ProjectCardSkeleton />
              <ProjectCardSkeleton />
              <ProjectCardSkeleton />
            </div>
          ) : allProjectsQuery.isError ? (
            <ErrorState
              title={t('Gagal memuat daftar proyek', 'Failed to load projects')}
              onRetry={() => allProjectsQuery.refetch()}
            />
          ) : filteredProjects.length === 0 ? (
            <EmptyState
              title={t('Tidak ada proyek yang sesuai filter', 'No projects match these filters')}
              description={t(
                'Ubah pilihan kategori atau status untuk menampilkan proyek lainnya.',
                'Adjust the category or status filter to view other projects.',
              )}
              action={
                hasFilter ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('all');
                      setCategory('all');
                    }}
                    className="px-4 py-2 rounded-md border border-(--border-strong) bg-(--bg-surface) text-xs font-medium text-(--text-primary) hover:border-(--brand-royal) transition-colors cursor-pointer"
                  >
                    {t('Reset Filter', 'Reset Filters')}
                  </button>
                ) : undefined
              }
            />
          ) : (
            <LayoutGroup>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, index) => (
                    <ProjectCard key={project.id} project={project} index={index} />
                  ))}
                </AnimatePresence>
              </div>
            </LayoutGroup>
          )}
        </div>
      </div>
    </section>
  );
}
