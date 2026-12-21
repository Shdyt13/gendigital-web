import type { ProjectStatus } from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

const STATUS_META: Record<
  ProjectStatus,
  { dot: string; classes: string }
> = {
  completed: {
    dot: 'bg-(--status-completed-fg)',
    classes:
      'bg-(--status-completed-bg) text-(--status-completed-fg) border-(--status-completed-border)',
  },
  in_progress: {
    dot: 'bg-(--status-progress-fg)',
    classes:
      'bg-(--status-progress-bg) text-(--status-progress-fg) border-(--status-progress-border)',
  },
  planned: {
    dot: 'bg-(--status-planned-fg)',
    classes:
      'bg-(--status-planned-bg) text-(--status-planned-fg) border-(--status-planned-border)',
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const { statusLabel } = useI18n();
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border font-mono text-[11px] font-medium leading-none tracking-[0.02em]',
        meta.classes,
        className,
      )}
    >
      <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full', meta.dot)} />
      {statusLabel(status)}
    </span>
  );
}
