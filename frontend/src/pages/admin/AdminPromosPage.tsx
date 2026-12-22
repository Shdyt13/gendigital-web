import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Loader2, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useAdminPromos, useMediaMutations, usePromoMutations } from '@/lib/adminQueries';
import { useI18n } from '@/lib/i18n';
import { IMAGE_ACCEPT_ATTR, validateImageFile, validatePromoInput } from '@/lib/validation';
import type { Promo, PromoInput } from '@/lib/types';
import { BRAND } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { SlideModal } from '@/components/admin/SlideModal';
import { EmptyState, ErrorState } from '@/components/ui/StateBlocks';
import { ValidationAlert } from '@/components/ui/ValidationAlert';
import { LoadingButton } from '@/components/ui/LoadingButton';

const EMPTY_FORM: PromoInput = {
  title: '',
  description: '',
  banner_url: '',
  cta_link: BRAND.telegramUrl,
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10),
  is_active: 1,
};

export function AdminPromosPage() {
  const { locale, t } = useI18n();
  const promosQuery = useAdminPromos();
  const { create, update, remove } = usePromoMutations();
  const { upload } = useMediaMutations();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Promo | null>(null);
  const [form, setForm] = useState<PromoInput>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors([]);
    setModalOpen(true);
  }

  function openEdit(promo: Promo) {
    setEditing(promo);
    setForm({
      title: promo.title,
      description: promo.description,
      banner_url: promo.banner_url ?? '',
      cta_link: promo.cta_link ?? BRAND.telegramUrl,
      start_date: promo.start_date,
      end_date: promo.end_date,
      is_active: promo.is_active,
    });
    setFormErrors([]);
    setModalOpen(true);
  }

  async function handleBannerUpload(file: File | undefined) {
    if (!file) return;
    setFormErrors([]);
    const check = validateImageFile(file, locale);
    if (!check.valid) {
      setFormErrors(check.errors);
      return;
    }
    try {
      const uploaded = await upload.mutateAsync(file);
      setForm((prev) => ({ ...prev, banner_url: uploaded.url }));
    } catch (err) {
      setFormErrors([
        err instanceof Error
          ? err.message
          : t('Gagal mengunggah banner promo.', 'Failed to upload promo banner.'),
      ]);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormErrors([]);
    const check = validatePromoInput(form, locale);
    if (!check.valid) {
      setFormErrors(check.errors);
      return;
    }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, input: form });
      } else {
        await create.mutateAsync(form);
      }
      setModalOpen(false);
    } catch (err) {
      setFormErrors([
        err instanceof Error
          ? err.message
          : t('Gagal menyimpan promo.', 'Failed to save promo.'),
      ]);
    }
  }

  async function handleToggleActive(promo: Promo) {
    if (togglingId === promo.id) return;
    setTogglingId(promo.id);
    try {
      await update.mutateAsync({
        id: promo.id,
        input: {
          title: promo.title,
          description: promo.description,
          banner_url: promo.banner_url,
          cta_link: promo.cta_link,
          start_date: promo.start_date,
          end_date: promo.end_date,
          is_active: promo.is_active === 1 ? 0 : 1,
        },
      });
    } finally {
      setTogglingId(null);
    }
  }

  const isSaving = create.isPending || update.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-muted)">
            CMS // PROMOS
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
            {t('Manajemen Promo', 'Promo Management')}
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-(--brand-royal) text-white text-xs font-medium hover:bg-(--brand-royal-hover) transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t('Tambah Promo', 'Add Promo')}
        </button>
      </div>

      {promosQuery.isError ? (
        <ErrorState
          title={t('Gagal memuat daftar promo', 'Failed to load promos')}
          onRetry={() => promosQuery.refetch()}
        />
      ) : null}

      {!promosQuery.isLoading && (promosQuery.data?.length ?? 0) === 0 ? (
        <EmptyState
          title={t('Belum ada promo terdaftar', 'No promos created yet')}
          description={t(
            'Buat promo aktif untuk menampilkannya secara otomatis di Announcement Bar dan halaman Promo.',
            'Create an active promo to display it automatically in the Announcement Bar and Promos page.',
          )}
          action={
            <button
              type="button"
              onClick={openCreate}
              className="px-4 py-2 rounded-md bg-(--brand-royal) text-white text-xs font-medium cursor-pointer"
            >
              {t('Buat Promo Pertama', 'Create First Promo')}
            </button>
          }
        />
      ) : (
        <>
          {/* Tampilan Mobile: Kartu Promo Tanpa Scroll Horizontal */}
          <div className="md:hidden space-y-3">
            {(promosQuery.data ?? []).map((promo) => {
              const active = promo.is_active === 1;
              return (
                <div key={promo.id} className="card-elevated p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    {promo.banner_url ? (
                      <img
                        src={promo.banner_url}
                        alt={promo.title}
                        className="w-12 h-9 rounded-sm object-cover border border-(--border-subtle) shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-9 rounded-sm bg-(--bg-ink) text-[10px] font-mono text-slate-400 flex items-center justify-center shrink-0">
                        TXT
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-(--text-primary) wrap-break-word">
                        {promo.title}
                      </p>
                      <p className="mt-0.5 text-xs text-(--text-muted) line-clamp-2">
                        {promo.description}
                      </p>
                    </div>
                  </div>

                  <p className="font-mono-tabular text-[11px] text-(--text-secondary)">
                    {promo.start_date} → {promo.end_date}
                  </p>

                  <div className="pt-2.5 border-t border-(--border-subtle) flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        aria-label={t('Ubah status aktif promo', 'Toggle promo active state')}
                        onClick={() => handleToggleActive(promo)}
                        className={cn(
                          'relative inline-flex h-5 w-9 items-center rounded-full border transition-colors cursor-pointer',
                          active
                            ? 'bg-(--brand-royal) border-(--brand-royal)'
                            : 'bg-(--bg-surface-muted) border-(--border-strong)',
                        )}
                      >
                        <motion.span
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                          className={cn(
                            'inline-block h-3.5 w-3.5 rounded-full bg-white',
                            active ? 'translate-x-4' : 'translate-x-0.5',
                          )}
                        />
                      </button>
                      <span className="text-xs text-(--text-secondary)">
                        {active ? t('Aktif', 'Active') : t('Nonaktif', 'Inactive')}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(promo)}
                        className="p-1.5 rounded-md border border-(--border-subtle) text-(--text-secondary) hover:border-(--brand-royal) hover:text-(--brand-royal) cursor-pointer"
                        aria-label={t('Edit promo', 'Edit promo')}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === promo.id}
                        aria-busy={deletingId === promo.id || undefined}
                        onClick={async () => {
                          if (!window.confirm(t('Hapus promo ini?', 'Delete this promo?'))) return;
                          setDeletingId(promo.id);
                          try {
                            await remove.mutateAsync(promo.id);
                          } finally {
                            setDeletingId(null);
                          }
                        }}
                        className="p-1.5 rounded-md border border-(--border-subtle) text-(--text-secondary) hover:border-(--status-danger-fg) hover:text-(--status-danger-fg) disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        aria-label={t('Hapus promo', 'Delete promo')}
                      >
                        {deletingId === promo.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tampilan Tablet & Desktop: Tabel */}
          <div className="hidden md:block card-elevated overflow-hidden">
            <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-(--border-subtle) bg-(--bg-subtle) font-mono text-[11px] uppercase tracking-[0.12em] text-(--text-muted)">
                <th className="px-4 py-3">{t('Promo', 'Promo')}</th>
                <th className="px-4 py-3">{t('Periode', 'Schedule')}</th>
                <th className="px-4 py-3">{t('Status', 'Status')}</th>
                <th className="px-4 py-3 text-right">{t('Aksi', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-subtle) text-sm">
              {(promosQuery.data ?? []).map((promo) => {
                const active = promo.is_active === 1;
                return (
                  <tr key={promo.id} className="hover:bg-(--bg-subtle)/60 transition-colors">
                    <td className="px-4 py-3.5 max-w-md">
                      <div className="flex items-center gap-3">
                        {promo.banner_url ? (
                          <img
                            src={promo.banner_url}
                            alt={promo.title}
                            className="w-12 h-9 rounded-sm object-cover border border-(--border-subtle) shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-9 rounded-sm bg-(--bg-ink) text-[10px] font-mono text-slate-400 flex items-center justify-center shrink-0">
                            TXT
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-(--text-primary) truncate">
                            {promo.title}
                          </p>
                          <p className="text-xs text-(--text-muted) truncate">
                            {promo.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono-tabular text-xs text-(--text-secondary) whitespace-nowrap">
                      {promo.start_date} → {promo.end_date}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        aria-label={t('Ubah status aktif promo', 'Toggle promo active state')}
                        onClick={() => handleToggleActive(promo)}
                        className={cn(
                          'relative inline-flex h-5 w-9 items-center rounded-full border transition-colors cursor-pointer',
                          active
                            ? 'bg-(--brand-royal) border-(--brand-royal)'
                            : 'bg-(--bg-surface-muted) border-(--border-strong)',
                        )}
                      >
                        <motion.span
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                          className={cn(
                            'inline-block h-3.5 w-3.5 rounded-full bg-white',
                            active ? 'translate-x-4' : 'translate-x-0.5',
                          )}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(promo)}
                          className="p-1.5 rounded-sm border border-(--border-subtle) text-(--text-secondary) hover:border-(--brand-royal) hover:text-(--brand-royal) cursor-pointer"
                          aria-label={t('Edit promo', 'Edit promo')}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === promo.id}
                          aria-busy={deletingId === promo.id || undefined}
                          onClick={async () => {
                            if (!window.confirm(t('Hapus promo ini?', 'Delete this promo?'))) return;
                            setDeletingId(promo.id);
                            try {
                              await remove.mutateAsync(promo.id);
                            } finally {
                              setDeletingId(null);
                            }
                          }}
                          className="p-1.5 rounded-sm border border-(--border-subtle) text-(--text-secondary) hover:border-(--status-danger-fg) hover:text-(--status-danger-fg) disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                          aria-label={t('Hapus promo', 'Delete promo')}
                        >
                          {deletingId === promo.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      <SlideModal
        open={modalOpen}
        title={editing ? t('Edit Promo', 'Edit Promo') : t('Tambah Promo Baru', 'New Promo')}
        subtitle={t('Promo aktif tampil otomatis sesuai tanggal WIB.', 'Active promos display automatically based on WIB dates.')}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <ValidationAlert
            variant="error"
            messages={formErrors}
            onDismiss={() => setFormErrors([])}
          />
          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              {t('Judul Promo', 'Promo Title')}
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-(--border-subtle) text-sm focus:border-(--brand-royal) focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              {t('Deskripsi Singkat', 'Description')}
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-(--border-subtle) text-sm focus:border-(--brand-royal) focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              {t('Banner Promo (Upload R2 atau URL)', 'Promo Banner (R2 Upload or URL)')}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.banner_url ?? ''}
                onChange={(e) => setForm({ ...form, banner_url: e.target.value })}
                placeholder="/media/uploads/banner.webp"
                className="flex-1 px-3 py-2 rounded-md border border-(--border-subtle) font-mono text-xs focus:border-(--brand-royal) focus:outline-none"
              />
              <label
                aria-busy={upload.isPending || undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-(--border-strong) bg-(--bg-subtle) text-xs font-medium hover:border-(--brand-royal) shrink-0 ${upload.isPending ? 'opacity-65 pointer-events-none' : 'cursor-pointer'}`}
              >
                {upload.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                {upload.isPending ? t('Mengunggah...', 'Uploading...') : 'Upload'}
                <input
                  type="file"
                  accept={IMAGE_ACCEPT_ATTR}
                  className="hidden"
                  onChange={(e) => {
                    void handleBannerUpload(e.target.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
            </div>
            <p className="mt-1.5 text-[11px] text-(--text-muted)">
              {t(
                'Rekomendasi rasio: 4:3 atau 16:10 (1200×900 px / 1200×750 px) · Format: PNG, JPG, WEBP, GIF, AVIF.',
                'Recommended ratio: 4:3 or 16:10 (1200×900 px / 1200×750 px) · Formats: PNG, JPG, WEBP, GIF, AVIF.',
              )}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              CTA Link
            </label>
            <input
              type="url"
              value={form.cta_link ?? ''}
              onChange={(e) => setForm({ ...form, cta_link: e.target.value })}
              placeholder={BRAND.telegramUrl}
              className="w-full px-3 py-2 rounded-md border border-(--border-subtle) font-mono text-xs focus:border-(--brand-royal) focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-(--text-primary) mb-1">
                {t('Tanggal Mulai', 'Start Date')}
              </label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-(--border-subtle) font-mono-tabular text-xs focus:border-(--brand-royal) focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-(--text-primary) mb-1">
                {t('Tanggal Berakhir', 'End Date')}
              </label>
              <input
                type="date"
                required
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-(--border-subtle) font-mono-tabular text-xs focus:border-(--brand-royal) focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-(--text-primary) cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active === 1}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })}
              className="rounded-sm"
            />
            {t('Aktifkan promo segera', 'Activate promo immediately')}
          </label>

          <div className="pt-4 border-t border-(--border-subtle) flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-md border border-(--border-subtle) text-xs font-medium text-(--text-secondary) hover:bg-(--bg-subtle) cursor-pointer"
            >
              {t('Batal', 'Cancel')}
            </button>
            <LoadingButton
              type="submit"
              loading={isSaving}
              loadingText={t('Menyimpan...', 'Saving...')}
              className="px-4 py-2 rounded-md bg-(--brand-royal) text-white text-xs font-medium hover:bg-(--brand-royal-hover)"
            >
              {editing ? t('Simpan Perubahan', 'Save Changes') : t('Simpan Promo', 'Create Promo')}
            </LoadingButton>
          </div>
        </form>
      </SlideModal>
    </div>
  );
}
