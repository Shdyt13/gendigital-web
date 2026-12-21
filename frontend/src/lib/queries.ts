import { useQuery } from '@tanstack/react-query';
import { api } from './api';
import { FALLBACK_PROJECTS, FALLBACK_PROMOS, FALLBACK_ROADMAPS } from './fallbackData';
import type { Project, ProjectDetail, ProjectRoadmap, ProjectStatus, Promo } from './types';

const USE_LOCAL_MOCK_IN_DEV =
  import.meta.env.DEV && import.meta.env.VITE_USE_WORKER_API !== 'true';

async function withDevFallback<T>(fetcher: () => Promise<T>, fallback: () => T): Promise<T> {
  if (USE_LOCAL_MOCK_IN_DEV) {
    return fallback();
  }
  try {
    return await fetcher();
  } catch (err) {
    if (import.meta.env.DEV) {
      return fallback();
    }
    throw err;
  }
}

export function useActivePromos() {
  return useQuery<Promo[]>({
    queryKey: ['public', 'promos'],
    queryFn: () => withDevFallback(() => api.getActivePromos(), () => FALLBACK_PROMOS),
  });
}

export function usePublicProjects(filters?: { status?: ProjectStatus; category?: string }) {
  return useQuery<Project[]>({
    queryKey: ['public', 'projects', filters?.status ?? 'all', filters?.category ?? 'all'],
    queryFn: () =>
      withDevFallback(
        () => api.getProjects(filters),
        () =>
          FALLBACK_PROJECTS.filter((p) => {
            if (filters?.status && p.status !== filters.status) return false;
            if (filters?.category && p.category !== filters.category) return false;
            return true;
          }),
      ),
  });
}

export function useProjectDetail(slug: string | undefined) {
  return useQuery<ProjectDetail>({
    queryKey: ['public', 'project', slug],
    enabled: Boolean(slug),
    queryFn: () =>
      withDevFallback(
        () => api.getProjectBySlug(slug!),
        () => {
          const project = FALLBACK_PROJECTS.find((p) => p.slug === slug);
          if (!project) {
            throw new Error('Proyek tidak ditemukan.');
          }
          const roadmaps = FALLBACK_ROADMAPS.filter((r) => r.project_id === project.id);
          return { project, roadmaps };
        },
      ),
  });
}

export function usePublicRoadmaps() {
  return useQuery<ProjectRoadmap[]>({
    queryKey: ['public', 'roadmaps'],
    queryFn: () => withDevFallback(() => api.getRoadmaps(), () => FALLBACK_ROADMAPS),
  });
}
