import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Download, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { DURATION, EASE_OUT } from '@/lib/motion';
import { triggerNativePwaInstall, usePwaInstall } from '@/lib/pwaInstall';
import { cn } from '@/lib/utils';
import { LoadingButton } from '@/components/ui/LoadingButton';

function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function InstallShortcutButton({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const { deferredPrompt, isInstalled } = usePwaInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [modalOrigin, setModalOrigin] = useState<string>('50% 50%');
  const [installing, setInstalling] = useState(false);
  const [downloadingUrl, setDownloadingUrl] = useState(false);
  const isMobile = isMobileDevice();

  async function handleClick(e: MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = Math.round(((rect.left + rect.width / 2) / window.innerWidth) * 100);
    const oy = Math.round(((rect.top + rect.height / 2) / window.innerHeight) * 100);
    setModalOrigin(`${ox}% ${oy}%`);

    if (deferredPrompt) {
      setInstalling(true);
      try {
        await triggerNativePwaInstall();
      } finally {
        setInstalling(false);
      }
      return;
    }

    setGuideOpen(true);
  }

  function handleDownloadDesktopShortcut() {
    setDownloadingUrl(true);
    const adminUrl = `${window.location.origin}/admin`;
    const iconUrl = `${window.location.origin}/brand/gendigital-icon.ico`;
    const content = `[InternetShortcut]\r\nURL=${adminUrl}\r\nIconFile=${iconUrl}\r\nIconIndex=0\r\n`;
    const blob = new Blob([content], { type: 'application/internet-shortcut' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Gendigital.id Admin.url';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    window.setTimeout(() => setDownloadingUrl(false), 450);
  }

  if (isInstalled) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-(--status-completed-border) bg-(--status-completed-bg) text-xs font-semibold text-(--status-completed-fg)',
          className,
        )}
      >
        <Check className="w-3.5 h-3.5" strokeWidth={2} />
        {compact ? t('Terpasang', 'Installed') : t('Shortcut Terpasang', 'Shortcut Installed')}
      </span>
    );
  }

  return (
    <>
      <LoadingButton
        type="button"
        onClick={handleClick}
        loading={installing}
        loadingText={t('Memasang...', 'Installing...')}
        icon={<Download className="w-3.5 h-3.5 text-(--brand-royal)" strokeWidth={1.75} />}
        className={cn(
          'px-3.5 py-2 rounded-full border border-(--border-strong) bg-(--bg-surface) text-xs font-semibold text-(--brand-navy) hover:border-(--brand-royal) hover:text-(--brand-royal) whitespace-nowrap',
          className,
        )}
      >
        {compact ? t('Install', 'Install') : t('Install Shortcut', 'Install Shortcut')}
      </LoadingButton>

      <AnimatePresence>
        {guideOpen ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
              exit={{ opacity: 0, transition: { duration: DURATION.fast, ease: EASE_OUT } }}
              onClick={() => setGuideOpen(false)}
              className="fixed inset-0 bg-[#020617]/55"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t('Install Shortcut Admin', 'Install Admin Shortcut')}
              style={{ transformOrigin: modalOrigin }}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{
                opacity: 1,
                scale: 1,
                transition: { duration: DURATION.base, ease: EASE_OUT },
              }}
              exit={{
                opacity: 0,
                scale: 0.92,
                transition: { duration: DURATION.fast, ease: EASE_OUT },
              }}
              className="relative z-10 w-full max-w-md card-elevated p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/brand/shortcut-icon-192.png"
                    alt="Gendigital.id"
                    className="w-10 h-10 rounded-xl shadow-sm shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-(--brand-navy)">
                      {t('Install Shortcut Gendigital.id', 'Install Gendigital.id Shortcut')}
                    </h3>
                    <p className="text-xs text-(--text-muted)">
                      {t('Akses cepat CMS Admin dengan logo resmi Gendigital.id', 'Quick launch CMS Admin with the official Gendigital.id icon')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label={t('Tutup', 'Close')}
                  className="p-1.5 rounded-md text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-subtle) cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-(--text-secondary)">
                <div className="p-3 rounded-lg border border-(--border-subtle) bg-(--bg-subtle)">
                  <p className="font-semibold text-(--brand-navy)">
                    Chrome (Android &amp; Desktop)
                  </p>
                  <p className="mt-0.5">
                    {t(
                      'Buka Menu Chrome (⋮) → pilih "Tambahkan ke layar utama" (Add to Home screen) → "Install". Pada HP Xiaomi/MIUI, pastikan izin "Pintasan layar utama" (Home screen shortcuts) untuk Chrome aktif di Setelan Aplikasi.',
                      'Open Chrome Menu (⋮) → choose "Add to Home screen" → "Install". On Xiaomi/MIUI phones, ensure "Home screen shortcuts" permission is enabled for Chrome in App Settings.',
                    )}
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-(--border-subtle) bg-(--bg-subtle)">
                  <p className="font-semibold text-(--brand-navy)">Safari (iPhone / iPad)</p>
                  <p className="mt-0.5">
                    {t(
                      'Tekan tombol Share (ikon panah ke atas) lalu pilih "Add to Home Screen".',
                      'Tap the Share button and choose "Add to Home Screen".',
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-(--border-subtle) flex flex-wrap items-center justify-between gap-2">
                {!isMobile ? (
                  <LoadingButton
                    type="button"
                    onClick={handleDownloadDesktopShortcut}
                    loading={downloadingUrl}
                    loadingText={t('Menyiapkan...', 'Preparing...')}
                    icon={<Download className="w-3.5 h-3.5" />}
                    className="px-4 py-2 rounded-full bg-(--brand-royal) text-white text-xs font-semibold hover:bg-(--brand-royal-hover)"
                  >
                    {t('Unduh Shortcut Desktop (.url)', 'Download Desktop Shortcut (.url)')}
                  </LoadingButton>
                ) : (
                  <span className="text-[11px] text-(--text-muted)">
                    {t('Buka lewat Chrome biasa (bukan Incognito).', 'Open in regular Chrome (not Incognito).')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  className="px-3.5 py-2 rounded-full border border-(--border-subtle) text-xs font-medium text-(--text-secondary) hover:bg-(--bg-subtle) cursor-pointer"
                >
                  {t('Tutup', 'Close')}
                </button>
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
