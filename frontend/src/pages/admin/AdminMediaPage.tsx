import { useState } from 'react';
import { Check, Copy, Loader2, Trash2, Upload } from 'lucide-react';
import { useAdminMedia, useMediaMutations } from '@/lib/adminQueries';
import { useI18n } from '@/lib/i18n';
import { IMAGE_ACCEPT_ATTR, validateImageFile } from '@/lib/validation';
import { EmptyState, ErrorState } from '@/components/ui/StateBlocks';
import { ValidationAlert } from '@/components/ui/ValidationAlert';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminMediaPage() {
  const { locale, t } = useI18n();
  const mediaQuery = useAdminMedia();
  const { upload, remove } = useMediaMutations();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setUploadErrors([]);
    setUploadSuccess(null);

    const check = validateImageFile(file, locale);
    if (!check.valid) {
      setUploadErrors(check.errors);
      return;
    }

    try {
      const uploaded = await upload.mutateAsync(file);
      setUploadSuccess(
        t(
          `Gambar "${file.name}" berhasil diunggah (${uploaded.url}).`,
          `Image "${file.name}" uploaded successfully (${uploaded.url}).`,
        ),
      );
    } catch (err) {
      setUploadErrors([
        err instanceof Error
          ? err.message
          : t('Gagal mengunggah file gambar.', 'Failed to upload image file.'),
      ]);
    }
  }

  function handleCopy(key: string, url: string) {
    navigator.clipboard.writeText(url);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-muted)">
            CMS // CLOUDFLARE R2 MEDIA
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
            {t('Pustaka Media R2', 'R2 Media Library')}
          </h1>
        </div>

        <label
          aria-busy={upload.isPending || undefined}
          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-(--brand-royal) text-white text-xs font-medium hover:bg-(--brand-royal-hover) transition-colors ${upload.isPending ? 'opacity-70 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`}
        >
          {upload.isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          {upload.isPending
            ? t('Mengunggah...', 'Uploading...')
            : t('Unggah Gambar (Maks 5 MB)', 'Upload Image (Max 5 MB)')}
          <input
            type="file"
            accept={IMAGE_ACCEPT_ATTR}
            disabled={upload.isPending}
            className="hidden"
            onChange={(e) => {
              void handleUpload(e.target.files?.[0]);
              e.currentTarget.value = '';
            }}
          />
        </label>
      </div>

      <div className="card-elevated px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-(--text-secondary)">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-(--brand-royal) font-semibold">
          {t('Panduan Rasio', 'Aspect Ratio Guide')}
        </span>
        <span>
          <strong className="text-(--brand-navy)">{t('Thumbnail Proyek:', 'Project Thumbnail:')}</strong>{' '}
          <span className="font-mono-tabular">16:10 / 16:9 (1280×800 px)</span>
        </span>
        <span>
          <strong className="text-(--brand-navy)">{t('Banner Promo:', 'Promo Banner:')}</strong>{' '}
          <span className="font-mono-tabular">4:3 / 16:10 (1200×900 px)</span>
        </span>
        <span className="text-(--text-muted)">PNG, JPG, WEBP, GIF, AVIF</span>
      </div>

      <ValidationAlert
        variant="error"
        messages={uploadErrors}
        onDismiss={() => setUploadErrors([])}
      />
      {uploadSuccess ? (
        <ValidationAlert
          variant="success"
          messages={[uploadSuccess]}
          onDismiss={() => setUploadSuccess(null)}
        />
      ) : null}

      {mediaQuery.isError ? (
        <ErrorState
          title={t('Gagal memuat pustaka media R2', 'Failed to load R2 media library')}
          onRetry={() => mediaQuery.refetch()}
        />
      ) : null}

      {!mediaQuery.isLoading && (mediaQuery.data?.length ?? 0) === 0 ? (
        <EmptyState
          title={t('Bucket media R2 masih kosong', 'R2 media bucket is empty')}
          description={t(
            'Unggah banner promo atau thumbnail proyek untuk menyimpannya di Cloudflare R2.',
            'Upload promo banners or project thumbnails to store them in Cloudflare R2.',
          )}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(mediaQuery.data ?? []).map((item) => (
            <article
              key={item.key}
              className="card-elevated overflow-hidden flex flex-col"
            >
              <div className="aspect-16/10 bg-(--bg-subtle) border-b border-(--border-subtle) overflow-hidden">
                <img src={item.url} alt={item.key} className="w-full h-full object-cover" />
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] text-(--text-primary) truncate" title={item.key}>
                    {item.key}
                  </p>
                  <p className="font-mono-tabular text-[11px] text-(--text-muted) mt-0.5">
                    {formatBytes(item.size)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-(--border-subtle)">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.key, item.url)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-(--brand-royal) hover:underline cursor-pointer"
                  >
                    {copiedKey === item.key ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        {t('Tersalin', 'Copied')}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        {t('Salin URL', 'Copy URL')}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={deletingKey === item.key}
                    aria-busy={deletingKey === item.key || undefined}
                    onClick={async () => {
                      if (!window.confirm(t('Hapus file ini dari R2?', 'Delete this file from R2?'))) {
                        return;
                      }
                      setDeletingKey(item.key);
                      try {
                        await remove.mutateAsync(item.key);
                      } finally {
                        setDeletingKey(null);
                      }
                    }}
                    className="p-1.5 rounded-sm border border-(--border-subtle) text-(--text-secondary) hover:border-(--status-danger-fg) hover:text-(--status-danger-fg) disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    aria-label={t('Hapus file', 'Delete file')}
                  >
                    {deletingKey === item.key ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
