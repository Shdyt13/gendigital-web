import { Bot, Calculator, CalendarCheck2, Eye, Layers, Package, Store } from 'lucide-react';
import type { Project } from '@/lib/types';
import { getProjectCode, isOfficialProduct, isPrototypeProject } from '@/lib/projectCatalog';
import { PixelMark } from '@/components/ui/PixelMark';
import { cn } from '@/lib/utils';

function getCategoryIcon(project: Pick<Project, 'slug' | 'category'>) {
  if (project.slug === 'hpp-pricing-smart') return Calculator;
  if (project.slug === 'smart-inventory-management') return Package;
  if (project.slug === 'sistem-monitoring-toko') return Store;
  if (project.slug === 'comparative-ocr-analysis') return Eye;
  if (project.slug === 'sipadu-pengaduan-masyarakat') return Bot;
  if (project.slug === 'benan-island-resort-booking') return CalendarCheck2;
  const cat = project.category.toLowerCase();
  if (cat.includes('ai') || cat.includes('vision')) return Eye;
  if (cat.includes('automation')) return Bot;
  return Layers;
}

interface ProjectVisualProps {
  project: Pick<Project, 'slug' | 'title' | 'category' | 'thumbnail_url'>;
  compact?: boolean;
  className?: string;
}

/**
 * Menampilkan thumbnail R2 jika sudah diunggah admin, atau placeholder arsitektural gelap (#0B1221)
 * dengan hairline grid tipis dan ikon teknis minimal saat thumbnail_url masih null.
 */
export function ProjectVisual({ project, compact = false, className }: ProjectVisualProps) {
  if (project.thumbnail_url) {
    return (
      <div
        className={cn(
          'w-full overflow-hidden rounded-xl border border-(--border-subtle) bg-[#0B1221]',
          compact ? 'aspect-16/9' : 'aspect-[16/10]',
          className,
        )}
      >
        <img
          src={project.thumbnail_url}
          alt={project.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  const Icon = getCategoryIcon(project);
  const official = isOfficialProduct(project.slug);
  const prototype = isPrototypeProject(project);
  const code = getProjectCode(project);

  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-xl border border-white/10 bg-[#0B1221] relative flex flex-col justify-between select-none',
        compact ? 'h-32 sm:h-36 p-4' : 'aspect-[16/10] p-5',
        className,
      )}
    >
      {/* Hairline grid tipis */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(66,176,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(66,176,255,0.08) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          {official ? (
            <PixelMark mode="dark" className="w-3 h-3" />
          ) : (
            <span className="w-2 h-2 rounded-xs bg-[#42B0FF]/70" aria-hidden="true" />
          )}
          <span className="font-mono text-[10px] tracking-[0.14em] text-slate-400 uppercase">
            {code}
          </span>
        </div>

        <span className="w-8 h-8 rounded-md border border-white/10 bg-white/5 flex items-center justify-center text-[#42B0FF]">
          <Icon className="w-4 h-4" strokeWidth={1.6} />
        </span>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] text-slate-400 truncate">/{project.slug}</p>
          <p className="mt-0.5 font-display text-sm sm:text-base font-bold tracking-tight text-white truncate">
            {project.title}
          </p>
        </div>

        {official ? (
          <span className="font-mono text-[10px] px-2 py-0.5 rounded-sm bg-[#1E6BFF]/25 border border-[#42B0FF]/35 text-[#7DD3FC] shrink-0">
            OFFICIAL
          </span>
        ) : prototype ? (
          <span className="font-mono text-[10px] px-2 py-0.5 rounded-sm bg-amber-500/15 border border-amber-400/30 text-amber-300 shrink-0">
            PROTOTYPE
          </span>
        ) : null}
      </div>
    </div>
  );
}
