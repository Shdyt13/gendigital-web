import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LoadingButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
}

/**
 * Tombol aksi dengan loading state terstandar (spinner + aria-busy + anti double-submit).
 */
export function LoadingButton({
  loading = false,
  loadingText,
  icon,
  disabled,
  children,
  className,
  type = 'button',
  ...rest
}: LoadingButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-65 disabled:cursor-not-allowed',
        !isDisabled && 'cursor-pointer',
        className,
      )}
      {...rest}
    >
      {loading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        <>
          {icon}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}
