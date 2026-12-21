import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/utils';

export function RollingNumber({
  value,
  suffix = '',
  className,
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-baseline overflow-hidden font-mono-tabular', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ y: -8, opacity: 0, transition: { duration: 0.12, ease: [0.22, 1, 0.36, 1] } }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
      {suffix ? <span>{suffix}</span> : null}
    </span>
  );
}
