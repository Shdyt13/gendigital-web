import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, GitBranch } from 'lucide-react';
import type { Project } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { DURATION, EASE_OUT, STAGGER_STEP } from '@/lib/motion';
import {
  getLocalizedProjectSummary,
  isGithubUrl,
  isOfficialProduct,
  isPrototypeProject,
} from '@/lib/projectCatalog';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProjectVisual } from '@/components/ui/ProjectVisualPlaceholder';

interface ProjectCardProps {
  project: Project;
  index?: number;
}

export function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  const { locale, t } = useI18n();
  const official = isOfficialProduct(project.slug);
  const prototype = isPrototypeProject(project);
  const summary = getLocalizedProjectSummary(project, locale);
  const repoLabel = isGithubUrl(project.demo_url)
    ? t('Lihat Repository', 'View Repository')
    : t('Lihat Demo', 'View Demo');

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration: DURATION.base,
          delay: Math.min(index, 8) * STAGGER_STEP,
          ease: EASE_OUT,
        },
      }}
      exit={{
        opacity: 0,
        y: -6,
        transition: { duration: DURATION.fast, ease: EASE_OUT },
      }}
      className="group flex flex-col card-elevated-interactive p-5"
    >
      <Link to={`/projects/${project.slug}`} viewTransition className="block">
        <ProjectVisual project={project} />
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={project.status} />
          {official ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm border border-[#1E6BFF]/30 bg-[#1E6BFF]/10 font-mono text-[10px] font-semibold text-(--brand-royal)">
              {t('Produk Resmi', 'Official Product')}
            </span>
          ) : prototype ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm border border-(--status-planned-border) bg-(--status-planned-bg) font-mono text-[10px] font-semibold text-(--status-planned-fg)">
              {t('Prototipe', 'Prototype')}
            </span>
          ) : null}
        </div>
        <span className="font-mono text-[11px] text-(--text-muted)">{project.category}</span>
      </div>

      <h3 className="mt-2.5 font-display text-lg font-bold tracking-[-0.02em] text-(--text-primary)">
        <Link
          to={`/projects/${project.slug}`}
          viewTransition
          className="hover:text-(--brand-royal) transition-colors inline-flex items-start gap-1"
        >
          <span>{project.title}</span>
          <ArrowUpRight
            className="w-4 h-4 shrink-0 mt-1 opacity-0 -translate-x-0.5 transition-all duration-150 group-hover:opacity-100 group-hover:translate-x-0 text-(--brand-royal)"
            strokeWidth={1.75}
          />
        </Link>
      </h3>

      <p className="mt-1.5 text-sm leading-relaxed text-(--text-secondary) line-clamp-3 flex-1">
        {summary}
      </p>

      <div className="mt-4 pt-3 border-t border-(--border-subtle) space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {project.tech_stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="font-mono text-[11px] px-2 py-0.5 rounded-sm bg-(--bg-surface-muted) text-(--text-secondary)"
            >
              {tech}
            </span>
          ))}
          {project.tech_stack.length > 4 ? (
            <span className="font-mono text-[11px] px-2 py-0.5 rounded-sm text-(--text-muted)">
              +{project.tech_stack.length - 4}
            </span>
          ) : null}
        </div>

        {project.demo_url ? (
          <a
            href={project.demo_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--brand-royal) hover:underline"
          >
            <GitBranch className="w-3.5 h-3.5" strokeWidth={1.75} />
            {repoLabel}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        ) : null}
      </div>
    </motion.article>
  );
}
