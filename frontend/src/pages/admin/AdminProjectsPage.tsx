import { useMemo, useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Loader2, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useAdminProjects, useMediaMutations, useProjectMutations } from '@/lib/adminQueries';
import { useI18n } from '@/lib/i18n';
import { IMAGE_ACCEPT_ATTR, validateImageFile, validateProjectInput } from '@/lib/validation';
import type { Project, ProjectInput, ProjectStatus } from '@/lib/types';
import { cn, slugify } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SlideModal } from '@/components/admin/SlideModal';
import { EmptyState, ErrorState } from '@/components/ui/StateBlocks';
import { ValidationAlert } from '@/components/ui/ValidationAlert';
import { LoadingButton } from '@/components/ui/LoadingButton';

const EMPTY_FORM: ProjectInput = {
  title: '',
  slug: '',
  category: 'Web Development',
  status: 'in_progress',
  summary: '',
  tech_stack: [],
  thumbnail_url: '',
  demo_url: '',
  is_public: 1,
};

export function AdminProjectsPage() {
  const { locale, t } = useI18n();
  const projectsQuery = useAdminProjects();
  const { create, update, remove } = useProjectMutations();
  const { upload } = useMediaMutations();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectInput>(EMPTY_FORM);
  const [techInput, setTechInput] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (projectsQuery.data ?? []).filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (q && !`${p.title} ${p.slug} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [projectsQuery.data, search, statusFilter]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setTechInput('');
    setSlugTouched(false);
    setFormErrors([]);
    setModalOpen(true);
  }

  function openEdit(project: Project) {
    setEditing(project);
    setForm({
      title: project.title,
      slug: project.slug,
      category: project.category,
      status: project.status,
      summary: project.summary,
      tech_stack: [...project.tech_stack],
      thumbnail_url: project.thumbnail_url ?? '',
      demo_url: project.demo_url ?? '',
      is_public: project.is_public === 0 ? 0 : 1,
    });
    setTechInput('');
    setSlugTouched(true);
    setFormErrors([]);
    setModalOpen(true);
  }

  function addTechTag(raw: string) {
    const clean = raw.trim();
    if (!clean) return;
    if (!form.tech_stack.includes(clean)) {
      setForm((prev) => ({ ...prev, tech_stack: [...prev.tech_stack, clean] }));
    }
    setTechInput('');
  }

  async function handleThumbnailUpload(file: File | undefined) {
    if (!file) return;
    setFormErrors([]);
    const check = validateImageFile(file, locale);
    if (!check.valid) {
      setFormErrors(check.errors);
      return;
    }
    try {
      const uploaded = await upload.mutateAsync(file);
      setForm((prev) => ({ ...prev, thumbnail_url: uploaded.url }));
    } catch (err) {
      setFormErrors([
        err instanceof Error
          ? err.message
          : t('Gagal mengunggah thumbnail.', 'Failed to upload thumbnail.'),
      ]);
    }
  }

  async function handleTogglePublic(project: Project) {
    if (togglingId === project.id) return;
    setTogglingId(project.id);
    try {
      await update.mutateAsync({
        id: project.id,
        input: {
          slug: project.slug,
          title: project.title,
          summary: project.summary,
          category: project.category,
          status: project.status,
          tech_stack: project.tech_stack,
          thumbnail_url: project.thumbnail_url,
          demo_url: project.demo_url,
          is_public: project.is_public === 0 ? 1 : 0,
        },
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormErrors([]);
    const payload: ProjectInput = {
      ...form,
      slug: form.slug?.trim() ? slugify(form.slug) : slugify(form.title),
    };
    const check = validateProjectInput(payload, locale);
    if (!check.valid) {
      setFormErrors(check.errors);
      return;
    }
    try {
      if (editing) {
        await update.mutateAsync({ id: editing.id, input: payload });
      } else {
        await create.mutateAsync(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormErrors([
        err instanceof Error
          ? err.message
          : t('Gagal menyimpan proyek.', 'Failed to save project.'),
      ]);
    }
  }

  const isSaving = create.isPending || update.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-(--text-muted)">
            CMS // PROJECTS
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.03em] text-(--brand-navy)">
            {t('Manajemen Proyek', 'Project Management')}
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-(--brand-royal) text-white text-xs font-medium hover:bg-(--brand-royal-hover) transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t('Tambah Proyek', 'Add Project')}
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-(--text-muted) absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('Cari judul, slug, atau kategori...', 'Search title, slug, or category...')}
            className="w-full pl-9 pr-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) text-xs focus:border-(--brand-royal) focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
          className="px-3 py-2 rounded-md border border-(--border-subtle) bg-(--bg-surface) text-xs font-medium text-(--text-primary)"
        >
          <option value="all">{t('Semua Status', 'All Status')}</option>
          <option value="completed">{t('Selesai', 'Completed')}</option>
          <option value="in_progress">{t('Berjalan', 'In Progress')}</option>
          <option value="planned">{t('Direncanakan', 'Planned')}</option>
        </select>
      </div>

      {projectsQuery.isError ? (
        <ErrorState
          title={t('Gagal memuat proyek', 'Failed to load projects')}
          onRetry={() => projectsQuery.refetch()}
        />
      ) : null}

      {!projectsQuery.isLoading && filtered.length === 0 ? (
        <EmptyState
          title={t('Tidak ada proyek ditemukan', 'No projects found')}
          description={t(
            'Tambahkan proyek baru atau ubah kata kunci pencarian.',
            'Add a new project or adjust your search query.',
          )}
        />
      ) : (
        <>
          {/* Tampilan Mobile: Kartu Proyek Tanpa Scroll Horizontal */}
          <div className="md:hidden space-y-3">
            {filtered.map((project) => (
              <div key={project.id} className="card-elevated p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-(--text-primary) wrap-break-word">
                      {project.title}
                    </p>
                    <p className="font-mono text-[11px] text-(--text-muted) truncate">
                      /{project.slug}
                    </p>
                  </div>
                  <StatusBadge status={project.status} />
                </div>

                <p className="text-xs text-(--text-secondary)">{project.category}</p>

                <div className="flex flex-wrap gap-1">
                  {project.tech_stack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-(--bg-surface-muted) text-(--text-secondary)"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.tech_stack.length > 4 ? (
                    <span className="font-mono text-[10px] text-(--text-muted)">
                      +{project.tech_stack.length - 4}
                    </span>
                  ) : null}
                </div>

                <div className="pt-2.5 border-t border-(--border-subtle) flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.is_public !== 0}
                      aria-label={t('Ubah visibilitas publik proyek', 'Toggle project visibility')}
                      disabled={togglingId === project.id}
                      onClick={() => void handleTogglePublic(project)}
                      className={cn(
                        'relative inline-flex h-5 w-9 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait',
                        project.is_public !== 0
                          ? 'bg-(--brand-royal) border-(--brand-royal)'
                          : 'bg-(--bg-surface-muted) border-(--border-strong)',
                      )}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                        className={cn(
                          'inline-block h-3.5 w-3.5 rounded-full bg-white',
                          project.is_public !== 0 ? 'translate-x-4' : 'translate-x-0.5',
                        )}
                      />
                    </button>
                    <span className="text-xs text-(--text-secondary)">
                      {project.is_public !== 0 ? t('Publik', 'Public') : t('Tersembunyi', 'Hidden')}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(project)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-(--border-subtle) text-xs font-medium text-(--text-secondary) hover:border-(--brand-royal) hover:text-(--brand-royal) cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {t('Edit', 'Edit')}
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === project.id}
                    aria-busy={deletingId === project.id || undefined}
                    onClick={async () => {
                      if (
                        !window.confirm(
                          t(
                            'Hapus proyek ini beserta seluruh roadmap terkait?',
                            'Delete this project and all linked roadmaps?',
                          ),
                        )
                      ) {
                        return;
                      }
                      setDeletingId(project.id);
                      try {
                        await remove.mutateAsync(project.id);
                      } finally {
                        setDeletingId(null);
                      }
                    }}
                    className="p-1.5 rounded-md border border-(--border-subtle) text-(--text-secondary) hover:border-(--status-danger-fg) hover:text-(--status-danger-fg) disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    aria-label={t('Hapus proyek', 'Delete project')}
                  >
                    {deletingId === project.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tampilan Tablet & Desktop: Tabel */}
          <div className="hidden md:block card-elevated overflow-hidden">
            <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-(--border-subtle) bg-(--bg-subtle) font-mono text-[11px] uppercase tracking-[0.12em] text-(--text-muted)">
                <th className="px-4 py-3">{t('Proyek', 'Project')}</th>
                <th className="px-4 py-3">{t('Kategori', 'Category')}</th>
                <th className="px-4 py-3">{t('Status', 'Status')}</th>
                <th className="px-4 py-3">{t('Publik', 'Public')}</th>
                <th className="px-4 py-3">Tech Stack</th>
                <th className="px-4 py-3 text-right">{t('Aksi', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-subtle) text-sm">
              {filtered.map((project) => (
                <tr key={project.id} className="hover:bg-(--bg-subtle)/60 transition-colors">
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-(--text-primary)">{project.title}</p>
                    <p className="font-mono text-[11px] text-(--text-muted)">/{project.slug}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-(--text-secondary) whitespace-nowrap">
                    {project.category}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <StatusBadge status={project.status} />
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={project.is_public !== 0}
                      aria-label={t('Ubah visibilitas publik proyek', 'Toggle project visibility')}
                      disabled={togglingId === project.id}
                      onClick={() => void handleTogglePublic(project)}
                      className={cn(
                        'relative inline-flex h-5 w-9 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait',
                        project.is_public !== 0
                          ? 'bg-(--brand-royal) border-(--brand-royal)'
                          : 'bg-(--bg-surface-muted) border-(--border-strong)',
                      )}
                    >
                      <motion.span
                        layout
                        transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                        className={cn(
                          'inline-block h-3.5 w-3.5 rounded-full bg-white',
                          project.is_public !== 0 ? 'translate-x-4' : 'translate-x-0.5',
                        )}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {project.tech_stack.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-(--bg-surface-muted) text-(--text-secondary)"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.tech_stack.length > 3 ? (
                        <span className="font-mono text-[10px] text-(--text-muted)">
                          +{project.tech_stack.length - 3}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(project)}
                        className="p-1.5 rounded-sm border border-(--border-subtle) text-(--text-secondary) hover:border-(--brand-royal) hover:text-(--brand-royal) cursor-pointer"
                        aria-label={t('Edit proyek', 'Edit project')}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === project.id}
                        aria-busy={deletingId === project.id || undefined}
                        onClick={async () => {
                          if (
                            !window.confirm(
                              t(
                                'Hapus proyek ini beserta seluruh roadmap terkait?',
                                'Delete this project and all linked roadmaps?',
                              ),
                            )
                          ) {
                            return;
                          }
                          setDeletingId(project.id);
                          try {
                            await remove.mutateAsync(project.id);
                          } finally {
                            setDeletingId(null);
                          }
                        }}
                        className="p-1.5 rounded-sm border border-(--border-subtle) text-(--text-secondary) hover:border-(--status-danger-fg) hover:text-(--status-danger-fg) disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        aria-label={t('Hapus proyek', 'Delete project')}
                      >
                        {deletingId === project.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <SlideModal
        open={modalOpen}
        title={editing ? t('Edit Proyek', 'Edit Project') : t('Tambah Proyek Baru', 'New Project')}
        subtitle={t('Slug dibuat otomatis dari judul dan dapat disesuaikan.', 'Slug is auto-generated from the title and editable.')}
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
              {t('Judul Proyek', 'Project Title')}
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  title,
                  slug: slugTouched ? prev.slug : slugify(title),
                }));
              }}
              className="w-full px-3 py-2 rounded-md border border-(--border-subtle) text-sm focus:border-(--brand-royal) focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-(--text-primary) mb-1">
                Slug URL
              </label>
              <input
                type="text"
                required
                value={form.slug ?? ''}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm({ ...form, slug: e.target.value });
                }}
                className="w-full px-3 py-2 rounded-md border border-(--border-subtle) font-mono text-xs focus:border-(--brand-royal) focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-(--text-primary) mb-1">
                {t('Kategori', 'Category')}
              </label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Web Development / AI & Computer Vision"
                className="w-full px-3 py-2 rounded-md border border-(--border-subtle) text-sm focus:border-(--brand-royal) focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
              className="w-full px-3 py-2 rounded-md border border-(--border-subtle) text-sm focus:border-(--brand-royal) focus:outline-none"
            >
              <option value="completed">{t('Selesai (completed)', 'Completed')}</option>
              <option value="in_progress">{t('Berjalan (in_progress)', 'In Progress')}</option>
              <option value="planned">{t('Direncanakan (planned)', 'Planned')}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              {t('Ringkasan / Studi Kasus', 'Summary / Case Study')}
            </label>
            <textarea
              required
              rows={4}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-(--border-subtle) text-sm focus:border-(--brand-royal) focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              Tech Stack ({t('tekan Enter untuk menambah', 'press Enter to add')})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addTechTag(techInput);
                  }
                }}
                placeholder="Rust, React, PyTorch..."
                className="flex-1 px-3 py-2 rounded-md border border-(--border-subtle) font-mono text-xs focus:border-(--brand-royal) focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addTechTag(techInput)}
                className="px-3 py-2 rounded-md border border-(--border-strong) text-xs font-medium hover:border-(--brand-royal) cursor-pointer"
              >
                {t('Tambah', 'Add')}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {form.tech_stack.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 rounded-sm bg-(--bg-surface-muted) text-(--text-primary)"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        tech_stack: prev.tech_stack.filter((x) => x !== tag),
                      }))
                    }
                    className="text-(--text-muted) hover:text-(--status-danger-fg) cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              {t('Thumbnail (Upload R2 atau URL)', 'Thumbnail (R2 Upload or URL)')}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.thumbnail_url ?? ''}
                onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                placeholder="/media/uploads/project-thumb.webp"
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
                    void handleThumbnailUpload(e.target.files?.[0]);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
            </div>
            <p className="mt-1.5 text-[11px] text-(--text-muted)">
              {t(
                'Rekomendasi rasio: 16:10 atau 16:9 (1280×800 px / 1280×720 px) · Format: PNG, JPG, WEBP, GIF, AVIF.',
                'Recommended ratio: 16:10 or 16:9 (1280×800 px / 1280×720 px) · Formats: PNG, JPG, WEBP, GIF, AVIF.',
              )}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-(--text-primary) mb-1">
              URL Demo ({t('Opsional', 'Optional')})
            </label>
            <input
              type="url"
              value={form.demo_url ?? ''}
              onChange={(e) => setForm({ ...form, demo_url: e.target.value })}
              placeholder="https://demo.gendigital.id"
              className="w-full px-3 py-2 rounded-md border border-(--border-subtle) font-mono text-xs focus:border-(--brand-royal) focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-(--text-primary) cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_public !== 0}
              onChange={(e) => setForm({ ...form, is_public: e.target.checked ? 1 : 0 })}
              className="rounded-sm accent-[#1E6BFF]"
            />
            {t('Tampilkan proyek ini di halaman publik', 'Show this project on public pages')}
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
              {editing ? t('Simpan Perubahan', 'Save Changes') : t('Simpan Proyek', 'Create Project')}
            </LoadingButton>
          </div>
        </form>
      </SlideModal>
    </div>
  );
}
