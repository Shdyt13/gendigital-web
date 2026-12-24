export type ProjectStatus = 'completed' | 'in_progress' | 'planned';

export interface Promo {
  id: number;
  title: string;
  description: string;
  banner_url: string | null;
  cta_link: string | null;
  start_date: string;
  end_date: string;
  is_active: number; // 1 | 0
  created_at: string;
}

export interface PromoInput {
  title: string;
  description: string;
  banner_url?: string | null;
  cta_link?: string | null;
  start_date: string;
  end_date: string;
  is_active: number;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  summary: string;
  category: string;
  status: ProjectStatus;
  tech_stack: string[];
  thumbnail_url: string | null;
  demo_url: string | null;
  is_public?: number; // 1 | 0
  created_at: string;
}

export interface ProjectInput {
  slug?: string;
  title: string;
  summary: string;
  category: string;
  status: ProjectStatus;
  tech_stack: string[];
  thumbnail_url?: string | null;
  demo_url?: string | null;
  is_public?: number;
}

export interface ProjectRoadmap {
  id: number;
  project_id: number;
  project_title?: string;
  project_slug?: string;
  project_status?: ProjectStatus;
  milestone_title: string;
  description: string | null;
  target_quarter: string;
  progress_percent: number;
  created_at: string;
}

export interface RoadmapInput {
  project_id: number;
  milestone_title: string;
  description?: string | null;
  target_quarter: string;
  progress_percent: number;
}

export interface ProjectDetail {
  project: Project;
  roadmaps: ProjectRoadmap[];
}

export interface ContactPayload {
  name: string;
  contact: string;
  service: string;
  message: string;
  turnstile_token?: string;
}

export interface ContactResponse {
  ok: boolean;
  delivered_via_bot: boolean;
  telegram_url: string;
  message: string;
}

export interface DashboardData {
  stats: {
    completed_projects: number;
    in_progress_projects: number;
    planned_projects: number;
    active_promos: number;
  };
  recent_projects: Project[];
  recent_roadmaps: ProjectRoadmap[];
}

export interface MediaItem {
  key: string;
  url: string;
  size: number;
  uploaded: string;
}
