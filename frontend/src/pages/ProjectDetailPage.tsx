import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, GitBranch, Send } from 'lucide-react';
import { useProjectDetail } from '@/lib/queries';
import { useI18n } from '@/lib/i18n';
import {
  getLocalizedProjectSummary,
  isGithubUrl,
  isOfficialProduct,
  isPrototypeProject,
} from '@/lib/projectCatalog';
import { buildTelegramDeepLink } from '@/lib/constants';
import { formatDateId } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProjectVisual } from '@/components/ui/ProjectVisualPlaceholder';
import { ErrorState } from '@/components/ui/StateBlocks';
import { usePageSeo } from '@/components/seo/SeoManager';

export function ProjectDetailPage() {
  const { locale, t } = useI18n();
  const { slug } = useParams<{ slug: string }>();
  const detailQuery = useProjectDetail(slug);
  const loadedProject = detailQuery.data?.project;

  usePageSeo(
    loadedProject
      ? {
          title: `${loadedProject.title} — Gendigital.id`,
          description: getLocalizedProjectSummary(loadedProject, locale),
          path: `/projects/${loadedProject.slug}`,
          image: loadedProject.thumbnail_url,
        }
      : null,
  );

  if (detailQuery.isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-pulse">
        <div className="h-4 w-32 bg-(--bg-surface-muted) rounded-sm" />
        <div className="mt-6 h-10 w-2/3 bg-(--bg-surface-muted) rounded-sm" />
        <div className="mt-4 h-5 w-full bg-(--bg-surface-muted) rounded-sm" />
        <div className="mt-8 aspect-16/10 w-full bg-(--bg-surface-muted) rounded-xl" />
      </div>
    );
  }

  if (detailQuery.isError || !detailQuery.data?.project) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-(--text-muted) hover:text-(--text-primary) mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t('Kembali ke Portofolio', 'Back to Portfolio')}
        </Link>
        <ErrorState
          title={t('Proyek tidak ditemukan', 'Project not found')}
          description={t(
            'Halaman studi kasus yang Anda cari belum tersedia atau telah dipindahkan.',
            'The case study you are looking for is unavailable or has been moved.',
          )}
          onRetry={() => detailQuery.refetch()}
        />
      </div>
    );
  }

  const { project, roadmaps } = detailQuery.data;
  const official = isOfficialProduct(project.slug);
  const prototype = isPrototypeProject(project);
  const summary = getLocalizedProjectSummary(project, locale);
  const isRepo = isGithubUrl(project.demo_url);

  const discussLink = buildTelegramDeepLink({
    service: project.category,
    message: `Saya tertarik mendiskusikan proyek serupa "${project.title}" (/${project.slug}).`,
  });

  return (
    <article>
      <div>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-6">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-(--text-muted) hover:text-(--text-primary) transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            {t('Semua Portofolio', 'All Projects')}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <StatusBadge status={project.status} />
            {official ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm border border-[#1E6BFF]/30 bg-[#1E6BFF]/10 font-mono text-[11px] font-semibold text-(--brand-royal)">
                {t('Produk Resmi Gendigital.id', 'Official Gendigital.id Product')}
              </span>
            ) : prototype ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm border border-(--status-planned-border) bg-(--status-planned-bg) font-mono text-[11px] font-semibold text-(--status-planned-fg)">
                {t('Prototipe', 'Prototype')}
              </span>
            ) : null}
            <span className="font-mono text-xs uppercase tracking-[0.12em] text-(--text-muted)">
              {project.category}
            </span>
            <span className="font-mono-tabular text-xs text-(--text-muted)">
              • {t('Dipublikasikan', 'Published')} {formatDateId(project.created_at)}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-(--brand-navy)">
            {project.title}
          </h1>

          <p className="mt-4 text-base sm:text-lg leading-relaxed text-(--text-secondary) max-w-[68ch]">
            {summary}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {project.demo_url ? (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-(--brand-royal) text-white text-sm font-semibold hover:bg-(--brand-royal-hover) transition-colors"
              >
                {isRepo ? <GitBranch className="w-4 h-4" strokeWidth={1.75} /> : null}
                {isRepo
                  ? t('Lihat Repository', 'View Repository')
                  : t('Lihat Demo / Live', 'View Live Demo')}
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              </a>
            ) : null}
            <a
              href={discussLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-(--border-strong) bg-(--bg-surface) text-sm font-semibold text-(--text-primary) hover:border-(--brand-royal) hover:text-(--brand-royal) transition-colors"
            >
              <Send className="w-4 h-4 text-(--brand-royal)" strokeWidth={1.75} />
              {t('Diskusikan Proyek Serupa di Telegram', 'Discuss a Similar Project on Telegram')}
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16 space-y-10">
        {/* Visual Preview (Rasio seragam 16:10 tanpa pemotongan tinggi) */}
        <ProjectVisual project={project} className="aspect-16/10" />

        {/* Tech Stack */}
        <section className="card-elevated p-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-(--text-muted)">
            {t('TEKNOLOGI YANG DIGUNAKAN', 'TECH STACK')}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {project.tech_stack.map((tech) => (
              <span
                key={tech}
                className="font-mono text-xs px-3 py-1.5 rounded-sm bg-(--bg-surface-muted) text-(--text-primary) border border-(--border-subtle)"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* Roadmap Proyek (Jika tersedia) */}
        {roadmaps.length > 0 ? (
          <section>
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-muted)">
                  {t('MILESTONE & PROGRES', 'MILESTONES & PROGRESS')}
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-(--brand-navy)">
                  {t('Roadmap Pengembangan Proyek', 'Project Development Roadmap')}
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {roadmaps.map((m) => (
                <div key={m.id} className="card-elevated p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tabular text-[11px] font-semibold px-2 py-0.5 rounded-sm bg-(--bg-ink) text-white">
                        {m.target_quarter}
                      </span>
                      <h3 className="font-display text-base font-bold text-(--text-primary)">
                        {m.milestone_title}
                      </h3>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-(--brand-royal)">
                      {m.progress_percent}%
                    </span>
                  </div>
                  {m.description ? (
                    <p className="mt-2 text-sm text-(--text-secondary) max-w-[68ch]">
                      {m.description}
                    </p>
                  ) : null}
                  <div className="mt-4 h-2 w-full rounded-xs bg-(--bg-surface-muted) overflow-hidden">
                    <div
                      className="h-full bg-(--brand-royal)"
                      style={{ width: `${m.progress_percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}
