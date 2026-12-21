import { cn } from '@/lib/utils';

export function ProjectCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col border border-(--border-subtle) bg-(--bg-surface) rounded-lg p-5 animate-pulse"
    >
      <div className="aspect-[16/10] w-full rounded-sm bg-(--bg-surface-muted)" />
      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="h-3 w-28 rounded-sm bg-(--bg-surface-muted)" />
        <div className="h-5 w-16 rounded-sm bg-(--bg-surface-muted)" />
      </div>
      <div className="mt-3 h-5 w-3/4 rounded-sm bg-(--bg-surface-muted)" />
      <div className="mt-2 h-3.5 w-full rounded-sm bg-(--bg-surface-muted)" />
      <div className="mt-1.5 h-3.5 w-5/6 rounded-sm bg-(--bg-surface-muted)" />
      <div className="mt-5 pt-3 border-t border-(--border-subtle) flex gap-1.5">
        <div className="h-5 w-14 rounded-sm bg-(--bg-surface-muted)" />
        <div className="h-5 w-16 rounded-sm bg-(--bg-surface-muted)" />
        <div className="h-5 w-12 rounded-sm bg-(--bg-surface-muted)" />
      </div>
    </div>
  );
}

export function RoadmapRowSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'border border-(--border-subtle) rounded-lg p-5 bg-(--bg-surface) animate-pulse',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="h-4 w-48 rounded-sm bg-(--bg-surface-muted)" />
        <div className="h-5 w-16 rounded-sm bg-(--bg-surface-muted)" />
      </div>
      <div className="mt-3 h-3.5 w-2/3 rounded-sm bg-(--bg-surface-muted)" />
      <div className="mt-4 h-2 w-full rounded-xs bg-(--bg-surface-muted)" />
    </div>
  );
}
