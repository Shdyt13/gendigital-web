import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-(--border-strong) rounded-lg bg-(--bg-subtle) p-10 text-center">
      <div className="mx-auto w-10 h-10 rounded-md border border-(--border-subtle) bg-(--bg-surface) flex items-center justify-center text-(--text-muted)">
        <Inbox className="w-5 h-5" strokeWidth={1.5} />
      </div>
      <h3 className="mt-4 font-display text-base font-bold tracking-[-0.02em] text-(--text-primary)">
        {title}
      </h3>
      <p className="mt-1.5 mx-auto max-w-md text-sm text-(--text-secondary)">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  title = 'Gagal memuat data',
  description = 'Terjadi gangguan saat mengambil data dari server. Silakan coba beberapa saat lagi.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="border border-(--status-danger-border) rounded-lg bg-(--status-danger-bg) p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="w-5 h-5 text-(--status-danger-fg) shrink-0 mt-0.5"
          strokeWidth={1.5}
        />
        <div>
          <h3 className="font-display text-sm font-bold text-(--status-danger-fg)">
            {title}
          </h3>
          <p className="mt-1 text-sm text-(--text-secondary)">{description}</p>
        </div>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-(--status-danger-border) bg-(--bg-surface) text-xs font-medium text-(--status-danger-fg) hover:bg-white transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
          Coba Lagi
        </button>
      ) : null}
    </div>
  );
}
