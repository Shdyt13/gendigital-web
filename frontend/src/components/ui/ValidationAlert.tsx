import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ValidationAlert({
  variant = 'error',
  messages,
  onDismiss,
  className,
}: {
  variant?: 'error' | 'success';
  messages: string[];
  onDismiss?: () => void;
  className?: string;
}) {
  if (messages.length === 0) return null;

  const isError = variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'flex items-start justify-between gap-2.5 rounded-lg border px-3.5 py-2.5 text-xs',
        isError
          ? 'border-(--status-danger-border) bg-(--status-danger-bg) text-(--status-danger-fg)'
          : 'border-(--status-completed-border) bg-(--status-completed-bg) text-(--status-completed-fg)',
        className,
      )}
    >
      <div className="flex items-start gap-2 min-w-0">
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
        )}
        {messages.length === 1 ? (
          <p className="leading-relaxed">{messages[0]}</p>
        ) : (
          <ul className="list-disc pl-4 space-y-0.5 leading-relaxed">
            {messages.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        )}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup pesan"
          className="p-0.5 rounded-sm opacity-75 hover:opacity-100 cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : null}
    </div>
  );
}
