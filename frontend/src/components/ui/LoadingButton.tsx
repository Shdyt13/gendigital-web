import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { PRESS_SPRING } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface LoadingButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  loading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
  children?: ReactNode;
}

/**
 * Tombol aksi dengan loading state terstandar + press physics (scale 0.96 lalu spring balik).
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
    <motion.button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      whileTap={isDisabled ? undefined : { scale: 0.96 }}
      transition={PRESS_SPRING}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 transition-colors duration-200 ease-out disabled:opacity-65 disabled:cursor-not-allowed',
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
    </motion.button>
  );
}
