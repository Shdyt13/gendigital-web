import { getAdminAuthHeader } from './adminAuth';
import type {
  ContactPayload,
  ContactResponse,
  DashboardData,
  MediaItem,
  Project,
  ProjectDetail,
  ProjectInput,
  ProjectRoadmap,
  ProjectStatus,
  Promo,
  PromoInput,
  RoadmapInput,
} from './types';

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const authHeaders = url.startsWith('/api/admin/') ? getAdminAuthHeader() : {};
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      ...authHeaders,
      ...(init?.body && !(init.body instanceof FormData)
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...init?.headers,
    },
    ...init,
  });

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const code = body?.error?.code ?? 'HTTP_ERROR';
    const message = body?.error?.message ?? `Permintaan gagal (HTTP ${res.status}).`;
    throw new ApiError(res.status, code, message);
  }

  return body as T;
}

export const api = {
  // ===== Public Endpoints =====
  async getActivePromos(): Promise<Promo[]> {
    const res = await requestJson<{ data: Promo[] }>('/api/promos');
    return res.data;
  },

  async getProjects(params?: { status?: ProjectStatus; category?: string }): Promise<Project[]> {
    const search = new URLSearchParams();
    if (params?.status) search.set('status', params.status);
    if (params?.category) search.set('category', params.category);
    const qs = search.toString();
    const res = await requestJson<{ data: Project[] }>(`/api/projects${qs ? `?${qs}` : ''}`);
    return res.data;
  },

  async getProjectBySlug(slug: string): Promise<ProjectDetail> {
    const res = await requestJson<{ data: ProjectDetail }>(
      `/api/projects/${encodeURIComponent(slug)}`,
    );
    return res.data;
  },

  async getRoadmaps(): Promise<ProjectRoadmap[]> {
    const res = await requestJson<{ data: ProjectRoadmap[] }>('/api/roadmaps');
    return res.data;
  },

  async submitContact(payload: ContactPayload): Promise<ContactResponse> {
    return requestJson<ContactResponse>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // ===== Admin Endpoints =====
  async getAdminDashboard(): Promise<DashboardData> {
    const res = await requestJson<{ data: DashboardData }>('/api/admin/dashboard');
    return res.data;
  },

  async getAdminPromos(): Promise<Promo[]> {
    const res = await requestJson<{ data: Promo[] }>('/api/admin/promos');
    return res.data;
  },

  async createPromo(input: PromoInput): Promise<Promo> {
    const res = await requestJson<{ data: Promo }>('/api/admin/promos', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async updatePromo(id: number, input: PromoInput): Promise<Promo> {
    const res = await requestJson<{ data: Promo }>(`/api/admin/promos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async deletePromo(id: number): Promise<void> {
    await requestJson(`/api/admin/promos/${id}`, { method: 'DELETE' });
  },

  async getAdminProjects(): Promise<Project[]> {
    const res = await requestJson<{ data: Project[] }>('/api/admin/projects');
    return res.data;
  },

  async createProject(input: ProjectInput): Promise<Project> {
    const res = await requestJson<{ data: Project }>('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async updateProject(id: number, input: ProjectInput): Promise<Project> {
    const res = await requestJson<{ data: Project }>(`/api/admin/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async deleteProject(id: number): Promise<void> {
    await requestJson(`/api/admin/projects/${id}`, { method: 'DELETE' });
  },

  async getAdminRoadmaps(): Promise<ProjectRoadmap[]> {
    const res = await requestJson<{ data: ProjectRoadmap[] }>('/api/admin/roadmaps');
    return res.data;
  },

  async createRoadmap(input: RoadmapInput): Promise<ProjectRoadmap> {
    const res = await requestJson<{ data: ProjectRoadmap }>('/api/admin/roadmaps', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async updateRoadmap(id: number, input: RoadmapInput): Promise<ProjectRoadmap> {
    const res = await requestJson<{ data: ProjectRoadmap }>(`/api/admin/roadmaps/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async deleteRoadmap(id: number): Promise<void> {
    await requestJson(`/api/admin/roadmaps/${id}`, { method: 'DELETE' });
  },

  async getAdminMedia(): Promise<MediaItem[]> {
    const res = await requestJson<{ data: MediaItem[] }>('/api/admin/media');
    return res.data;
  },

  async uploadMedia(file: File): Promise<{ key: string; url: string }> {
    const form = new FormData();
    form.append('file', file);
    const res = await requestJson<{ data: { key: string; url: string } }>('/api/admin/upload', {
      method: 'POST',
      body: form,
    });
    return res.data;
  },

  async deleteMedia(key: string): Promise<void> {
    await requestJson(`/api/admin/media/${key}`, { method: 'DELETE' });
  },
};
