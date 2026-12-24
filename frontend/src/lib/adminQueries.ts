import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { FALLBACK_PROJECTS, FALLBACK_PROMOS, FALLBACK_ROADMAPS } from './fallbackData';
import type {
  DashboardData,
  MediaItem,
  Project,
  ProjectInput,
  ProjectRoadmap,
  Promo,
  PromoInput,
  RoadmapInput,
} from './types';
import { slugify } from './utils';

// In-memory store khusus preview dev lokal (saat Worker Rust lokal belum dijalankan)
let devPromos: Promo[] = [...FALLBACK_PROMOS];
let devProjects: Project[] = [...FALLBACK_PROJECTS];
let devRoadmaps: ProjectRoadmap[] = [...FALLBACK_ROADMAPS];
let devMedia: MediaItem[] = [];

const USE_LOCAL_MOCK_IN_DEV =
  import.meta.env.DEV && import.meta.env.VITE_USE_WORKER_API !== 'true';

async function withDevFallback<T>(fn: () => Promise<T>, fallback: () => T): Promise<T> {
  if (USE_LOCAL_MOCK_IN_DEV) {
    return fallback();
  }
  try {
    return await fn();
  } catch (err) {
    if (import.meta.env.DEV) {
      return fallback();
    }
    throw err;
  }
}

export function useAdminDashboard() {
  return useQuery<DashboardData>({
    queryKey: ['admin', 'dashboard'],
    queryFn: () =>
      withDevFallback(
        () => api.getAdminDashboard(),
        () => ({
          stats: {
            completed_projects: devProjects.filter((p) => p.status === 'completed').length,
            in_progress_projects: devProjects.filter((p) => p.status === 'in_progress').length,
            planned_projects: devProjects.filter((p) => p.status === 'planned').length,
            active_promos: devPromos.filter((p) => p.is_active === 1).length,
          },
          recent_projects: devProjects.slice(0, 5),
          recent_roadmaps: devRoadmaps.slice(0, 5),
        }),
      ),
  });
}

// ===== PROMOS =====
export function useAdminPromos() {
  return useQuery<Promo[]>({
    queryKey: ['admin', 'promos'],
    queryFn: () => withDevFallback(() => api.getAdminPromos(), () => [...devPromos]),
  });
}

export function usePromoMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin', 'promos'] });
    qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    qc.invalidateQueries({ queryKey: ['public', 'promos'] });
  };

  const create = useMutation({
    mutationFn: (input: PromoInput) =>
      withDevFallback(
        () => api.createPromo(input),
        () => {
          const created: Promo = {
            id: Date.now(),
            title: input.title,
            description: input.description,
            banner_url: input.banner_url ?? null,
            cta_link: input.cta_link ?? null,
            start_date: input.start_date,
            end_date: input.end_date,
            is_active: input.is_active,
            created_at: new Date().toISOString(),
          };
          devPromos = [created, ...devPromos];
          return created;
        },
      ),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: number; input: PromoInput }) =>
      withDevFallback(
        () => api.updatePromo(id, input),
        () => {
          let updated: Promo | null = null;
          devPromos = devPromos.map((p) => {
            if (p.id !== id) return p;
            updated = {
              ...p,
              ...input,
              banner_url: input.banner_url ?? null,
              cta_link: input.cta_link ?? null,
            };
            return updated;
          });
          return updated!;
        },
      ),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) =>
      withDevFallback(
        () => api.deletePromo(id),
        () => {
          devPromos = devPromos.filter((p) => p.id !== id);
        },
      ),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

// ===== PROJECTS =====
export function useAdminProjects() {
  return useQuery<Project[]>({
    queryKey: ['admin', 'projects'],
    queryFn: () => withDevFallback(() => api.getAdminProjects(), () => [...devProjects]),
  });
}

export function useProjectMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin', 'projects'] });
    qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    qc.invalidateQueries({ queryKey: ['admin', 'roadmaps'] });
    qc.invalidateQueries({ queryKey: ['public', 'projects'] });
    qc.invalidateQueries({ queryKey: ['public', 'project'] });
  };

  const create = useMutation({
    mutationFn: (input: ProjectInput) =>
      withDevFallback(
        () => api.createProject(input),
        () => {
          const created: Project = {
            id: Date.now(),
            slug: input.slug?.trim() ? slugify(input.slug) : slugify(input.title),
            title: input.title,
            summary: input.summary,
            category: input.category,
            status: input.status,
            tech_stack: input.tech_stack,
            thumbnail_url: input.thumbnail_url ?? null,
            demo_url: input.demo_url ?? null,
            is_public: input.is_public === 0 ? 0 : 1,
            created_at: new Date().toISOString(),
          };
          devProjects = [created, ...devProjects];
          return created;
        },
      ),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: number; input: ProjectInput }) =>
      withDevFallback(
        () => api.updateProject(id, input),
        () => {
          let updated: Project | null = null;
          devProjects = devProjects.map((p) => {
            if (p.id !== id) return p;
            updated = {
              ...p,
              ...input,
              slug: input.slug?.trim() ? slugify(input.slug) : slugify(input.title),
              thumbnail_url: input.thumbnail_url ?? null,
              demo_url: input.demo_url ?? null,
              is_public: input.is_public === 0 ? 0 : 1,
            };
            return updated;
          });
          return updated!;
        },
      ),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) =>
      withDevFallback(
        () => api.deleteProject(id),
        () => {
          devProjects = devProjects.filter((p) => p.id !== id);
          devRoadmaps = devRoadmaps.filter((r) => r.project_id !== id);
        },
      ),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

// ===== ROADMAPS =====
export function useAdminRoadmaps() {
  return useQuery<ProjectRoadmap[]>({
    queryKey: ['admin', 'roadmaps'],
    queryFn: () => withDevFallback(() => api.getAdminRoadmaps(), () => [...devRoadmaps]),
  });
}

export function useRoadmapMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['admin', 'roadmaps'] });
    qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
    qc.invalidateQueries({ queryKey: ['public', 'roadmaps'] });
  };

  const create = useMutation({
    mutationFn: (input: RoadmapInput) =>
      withDevFallback(
        () => api.createRoadmap(input),
        () => {
          const project = devProjects.find((p) => p.id === input.project_id);
          const created: ProjectRoadmap = {
            id: Date.now(),
            project_id: input.project_id,
            project_title: project?.title,
            project_slug: project?.slug,
            project_status: project?.status,
            milestone_title: input.milestone_title,
            description: input.description ?? null,
            target_quarter: input.target_quarter,
            progress_percent: input.progress_percent,
            created_at: new Date().toISOString(),
          };
          devRoadmaps = [created, ...devRoadmaps];
          return created;
        },
      ),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, input }: { id: number; input: RoadmapInput }) =>
      withDevFallback(
        () => api.updateRoadmap(id, input),
        () => {
          const project = devProjects.find((p) => p.id === input.project_id);
          let updated: ProjectRoadmap | null = null;
          devRoadmaps = devRoadmaps.map((r) => {
            if (r.id !== id) return r;
            updated = {
              ...r,
              ...input,
              project_title: project?.title ?? r.project_title,
              project_slug: project?.slug ?? r.project_slug,
              project_status: project?.status ?? r.project_status,
              description: input.description ?? null,
            };
            return updated;
          });
          return updated!;
        },
      ),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) =>
      withDevFallback(
        () => api.deleteRoadmap(id),
        () => {
          devRoadmaps = devRoadmaps.filter((r) => r.id !== id);
        },
      ),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

// ===== MEDIA R2 =====
export function useAdminMedia() {
  return useQuery<MediaItem[]>({
    queryKey: ['admin', 'media'],
    queryFn: () => withDevFallback(() => api.getAdminMedia(), () => [...devMedia]),
  });
}

export function useMediaMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin', 'media'] });

  const upload = useMutation({
    mutationFn: (file: File) =>
      withDevFallback(
        () => api.uploadMedia(file),
        () => {
          const url = URL.createObjectURL(file);
          const key = `uploads/${Date.now()}-${file.name.toLowerCase().replace(/\s+/g, '-')}`;
          devMedia = [
            {
              key,
              url,
              size: file.size,
              uploaded: new Date().toISOString(),
            },
            ...devMedia,
          ];
          return { key, url };
        },
      ),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (key: string) =>
      withDevFallback(
        () => api.deleteMedia(key),
        () => {
          devMedia = devMedia.filter((m) => m.key !== key);
        },
      ),
    onSuccess: invalidate,
  });

  return { upload, remove };
}
