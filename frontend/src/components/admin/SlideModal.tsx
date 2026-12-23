import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

interface SlideModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

export function SlideModal({ open, title, subtitle, onClose, children }: SlideModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } }}
            onClick={onClose}
            className="fixed inset-0 bg-[#020617]/50"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: '24%', scale: 0.96, opacity: 0 }}
            animate={{
              x: 0,
              scale: 1,
              opacity: 1,
              transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
            }}
            exit={{
              x: '18%',
              scale: 0.97,
              opacity: 0,
              transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
            }}
            className="relative z-10 w-full max-w-xl origin-top-right bg-(--bg-surface) border-l border-(--border-subtle) h-full flex flex-col"
          >
            <div className="px-6 py-4 border-b border-(--border-subtle) flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-(--brand-navy)">
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-0.5 text-xs text-(--text-muted)">{subtitle}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog"
                className="p-1.5 rounded-md border border-(--border-subtle) text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-subtle) cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
