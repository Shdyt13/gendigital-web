use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PromoRow {
    pub id: i64,
    pub title: String,
    pub description: String,
    pub banner_url: Option<String>,
    pub cta_link: Option<String>,
    pub start_date: String,
    pub end_date: String,
    pub is_active: i64,
    pub created_at: String,
}

#[derive(Debug, Deserialize)]
pub struct PromoPayload {
    pub title: String,
    pub description: String,
    pub banner_url: Option<String>,
    pub cta_link: Option<String>,
    pub start_date: String,
    pub end_date: String,
    #[serde(default = "default_active")]
    pub is_active: i64,
}

fn default_active() -> i64 {
    1
}

#[derive(Debug, Clone, Deserialize)]
pub struct ProjectRow {
    pub id: i64,
    pub slug: String,
    pub title: String,
    pub summary: String,
    pub category: String,
    pub status: String,
    pub tech_stack: String,
    pub thumbnail_url: Option<String>,
    pub demo_url: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct ProjectResponse {
    pub id: i64,
    pub slug: String,
    pub title: String,
    pub summary: String,
    pub category: String,
    pub status: String,
    pub tech_stack: Vec<String>,
    pub thumbnail_url: Option<String>,
    pub demo_url: Option<String>,
    pub created_at: String,
}

impl From<ProjectRow> for ProjectResponse {
    fn from(row: ProjectRow) -> Self {
        let parsed_stack: Vec<String> =
            serde_json::from_str(&row.tech_stack).unwrap_or_default();
        Self {
            id: row.id,
            slug: row.slug,
            title: row.title,
            summary: row.summary,
            category: row.category,
            status: row.status,
            tech_stack: parsed_stack,
            thumbnail_url: row.thumbnail_url,
            demo_url: row.demo_url,
            created_at: row.created_at,
        }
    }
}

#[derive(Debug, Deserialize)]
pub struct ProjectPayload {
    pub slug: Option<String>,
    pub title: String,
    pub summary: String,
    pub category: String,
    pub status: String,
    #[serde(default)]
    pub tech_stack: Vec<String>,
    pub thumbnail_url: Option<String>,
    pub demo_url: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RoadmapRow {
    pub id: i64,
    pub project_id: i64,
    pub milestone_title: String,
    pub description: Option<String>,
    pub target_quarter: String,
    pub progress_percent: i64,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RoadmapWithProjectRow {
    pub id: i64,
    pub project_id: i64,
    pub project_title: String,
    pub project_slug: String,
    pub project_status: String,
    pub milestone_title: String,
    pub description: Option<String>,
    pub target_quarter: String,
    pub progress_percent: i64,
    pub created_at: String,
}

#[derive(Debug, Deserialize)]
pub struct RoadmapPayload {
    pub project_id: i64,
    pub milestone_title: String,
    pub description: Option<String>,
    pub target_quarter: String,
    #[serde(default)]
    pub progress_percent: i64,
}

#[derive(Debug, Serialize)]
pub struct ProjectDetailResponse {
    pub project: ProjectResponse,
    pub roadmaps: Vec<RoadmapRow>,
}

#[derive(Debug, Deserialize)]
pub struct ContactRequest {
    pub name: String,
    pub contact: String,
    pub service: String,
    pub message: String,
    pub turnstile_token: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct ContactResponse {
    pub ok: bool,
    pub delivered_via_bot: bool,
    pub telegram_url: String,
    pub message: String,
}

#[derive(Debug, Deserialize)]
pub struct CountRow {
    pub total: i64,
}

#[derive(Debug, Serialize)]
pub struct DashboardStats {
    pub completed_projects: i64,
    pub in_progress_projects: i64,
    pub planned_projects: i64,
    pub active_promos: i64,
}

#[derive(Debug, Serialize)]
pub struct DashboardResponse {
    pub stats: DashboardStats,
    pub recent_projects: Vec<ProjectResponse>,
    pub recent_roadmaps: Vec<RoadmapWithProjectRow>,
}

#[derive(Debug, Serialize)]
pub struct MediaItem {
    pub key: String,
    pub url: String,
    pub size: usize,
    pub uploaded: String,
}

pub fn is_valid_project_status(status: &str) -> bool {
    matches!(status, "completed" | "in_progress" | "planned")
}
