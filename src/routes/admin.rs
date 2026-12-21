use wasm_bindgen::JsValue;
use worker::*;

use crate::helpers::{
    json_error, json_response, opt_str_to_js, require_admin_access, sanitize_filename, slugify,
    today_wib_date,
};
use crate::models::{
    CountRow, DashboardResponse, DashboardStats, MediaItem, ProjectPayload, ProjectResponse,
    ProjectRow, PromoPayload, PromoRow, RoadmapPayload, RoadmapRow, RoadmapWithProjectRow,
    is_valid_project_status,
};

const MAX_UPLOAD_BYTES: usize = 5 * 1024 * 1024; // 5 MB

/// GET /api/admin/dashboard — Ringkasan metrik 4 kartu + pembaruan terakhir.
pub async fn get_dashboard(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let db = ctx.env.d1("DB")?;
    let today = today_wib_date();

    let completed = count_projects_by_status(&db, "completed").await?;
    let in_progress = count_projects_by_status(&db, "in_progress").await?;
    let planned = count_projects_by_status(&db, "planned").await?;

    let active_promos = db
        .prepare(
            "SELECT COUNT(*) AS total FROM promos WHERE is_active = 1 AND start_date <= ?1 AND end_date >= ?1",
        )
        .bind(&[JsValue::from_str(&today)])?
        .first::<CountRow>(None)
        .await?
        .map(|r| r.total)
        .unwrap_or(0);

    let recent_project_rows = db
        .prepare(
            "SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at
             FROM projects ORDER BY id DESC LIMIT 5",
        )
        .all()
        .await?
        .results::<ProjectRow>()?;

    let recent_roadmaps = db
        .prepare(
            "SELECT
                r.id, r.project_id, p.title AS project_title, p.slug AS project_slug, p.status AS project_status,
                r.milestone_title, r.description, r.target_quarter, r.progress_percent, r.created_at
             FROM project_roadmaps r
             INNER JOIN projects p ON p.id = r.project_id
             ORDER BY r.id DESC
             LIMIT 5",
        )
        .all()
        .await?
        .results::<RoadmapWithProjectRow>()?;

    let payload = DashboardResponse {
        stats: DashboardStats {
            completed_projects: completed,
            in_progress_projects: in_progress,
            planned_projects: planned,
            active_promos,
        },
        recent_projects: recent_project_rows
            .into_iter()
            .map(ProjectResponse::from)
            .collect(),
        recent_roadmaps,
    };

    json_response(&serde_json::json!({ "data": payload }), 200)
}

async fn count_projects_by_status(db: &D1Database, status: &str) -> Result<i64> {
    let row = db
        .prepare("SELECT COUNT(*) AS total FROM projects WHERE status = ?1")
        .bind(&[JsValue::from_str(status)])?
        .first::<CountRow>(None)
        .await?;
    Ok(row.map(|r| r.total).unwrap_or(0))
}

// ============================
// PROMOS CRUD
// ============================

pub async fn list_admin_promos(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let db = ctx.env.d1("DB")?;
    let rows = db
        .prepare(
            "SELECT id, title, description, banner_url, cta_link, start_date, end_date, is_active, created_at
             FROM promos ORDER BY id DESC",
        )
        .all()
        .await?
        .results::<PromoRow>()?;

    json_response(&serde_json::json!({ "data": rows }), 200)
}

pub async fn create_promo(mut req: Request, ctx: RouteContext<()>) -> Result<Response> {
    let actor = match require_admin_access(&req, &ctx.env) {
        Ok(email) => email,
        Err(resp) => return Ok(resp),
    };

    let payload: PromoPayload = match req.json().await {
        Ok(p) => p,
        Err(_) => return json_error(400, "INVALID_JSON", "Payload promo tidak valid."),
    };

    if payload.title.trim().is_empty()
        || payload.description.trim().is_empty()
        || payload.start_date.trim().is_empty()
        || payload.end_date.trim().is_empty()
    {
        return json_error(
            400,
            "VALIDATION_ERROR",
            "Judul, deskripsi, tanggal mulai, dan tanggal berakhir promo wajib diisi.",
        );
    }

    let is_active = if payload.is_active != 0 { 1 } else { 0 };
    let db = ctx.env.d1("DB")?;

    let created = db
        .prepare(
            "INSERT INTO promos (title, description, banner_url, cta_link, start_date, end_date, is_active)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
             RETURNING id, title, description, banner_url, cta_link, start_date, end_date, is_active, created_at",
        )
        .bind(&[
            JsValue::from_str(payload.title.trim()),
            JsValue::from_str(payload.description.trim()),
            opt_str_to_js(&payload.banner_url),
            opt_str_to_js(&payload.cta_link),
            JsValue::from_str(payload.start_date.trim()),
            JsValue::from_str(payload.end_date.trim()),
            JsValue::from_f64(is_active as f64),
        ])?
        .first::<PromoRow>(None)
        .await?;

    console_log!(
        "{}",
        serde_json::json!({ "event": "promo_created", "actor": actor })
    );

    json_response(&serde_json::json!({ "data": created }), 201)
}

pub async fn update_promo(mut req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let Ok(id) = ctx.param("id").map(String::as_str).unwrap_or("").parse::<i64>() else {
        return json_error(400, "INVALID_ID", "ID promo harus berupa angka.");
    };

    let payload: PromoPayload = match req.json().await {
        Ok(p) => p,
        Err(_) => return json_error(400, "INVALID_JSON", "Payload update promo tidak valid."),
    };

    let is_active = if payload.is_active != 0 { 1 } else { 0 };
    let db = ctx.env.d1("DB")?;

    let updated = db
        .prepare(
            "UPDATE promos
             SET title = ?1, description = ?2, banner_url = ?3, cta_link = ?4, start_date = ?5, end_date = ?6, is_active = ?7
             WHERE id = ?8
             RETURNING id, title, description, banner_url, cta_link, start_date, end_date, is_active, created_at",
        )
        .bind(&[
            JsValue::from_str(payload.title.trim()),
            JsValue::from_str(payload.description.trim()),
            opt_str_to_js(&payload.banner_url),
            opt_str_to_js(&payload.cta_link),
            JsValue::from_str(payload.start_date.trim()),
            JsValue::from_str(payload.end_date.trim()),
            JsValue::from_f64(is_active as f64),
            JsValue::from_f64(id as f64),
        ])?
        .first::<PromoRow>(None)
        .await?;

    match updated {
        Some(row) => json_response(&serde_json::json!({ "data": row }), 200),
        None => json_error(404, "PROMO_NOT_FOUND", "Promo tidak ditemukan."),
    }
}

pub async fn delete_promo(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let Ok(id) = ctx.param("id").map(String::as_str).unwrap_or("").parse::<i64>() else {
        return json_error(400, "INVALID_ID", "ID promo harus berupa angka.");
    };

    let db = ctx.env.d1("DB")?;
    db.prepare("DELETE FROM promos WHERE id = ?1")
        .bind(&[JsValue::from_f64(id as f64)])?
        .run()
        .await?;

    json_response(&serde_json::json!({ "deleted": true, "id": id }), 200)
}

// ============================
// PROJECTS CRUD
// ============================

pub async fn list_admin_projects(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let db = ctx.env.d1("DB")?;
    let rows = db
        .prepare(
            "SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at
             FROM projects
             ORDER BY CASE slug
                WHEN 'hpp-pricing-smart' THEN 1
                WHEN 'smart-inventory-management' THEN 2
                WHEN 'sistem-monitoring-toko' THEN 3
                WHEN 'comparative-ocr-analysis' THEN 4
                WHEN 'sipadu-pengaduan-masyarakat' THEN 5
                WHEN 'benan-island-resort-booking' THEN 6
                ELSE 100
             END ASC, id DESC",
        )
        .all()
        .await?
        .results::<ProjectRow>()?;

    let data: Vec<ProjectResponse> = rows.into_iter().map(ProjectResponse::from).collect();
    json_response(&serde_json::json!({ "data": data }), 200)
}

pub async fn create_project(mut req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let payload: ProjectPayload = match req.json().await {
        Ok(p) => p,
        Err(_) => return json_error(400, "INVALID_JSON", "Payload proyek tidak valid."),
    };

    let title = payload.title.trim();
    let summary = payload.summary.trim();
    let category = payload.category.trim();
    let status = payload.status.trim();

    if title.is_empty() || summary.is_empty() || category.is_empty() {
        return json_error(
            400,
            "VALIDATION_ERROR",
            "Judul, ringkasan, dan kategori proyek wajib diisi.",
        );
    }
    if !is_valid_project_status(status) {
        return json_error(
            400,
            "INVALID_STATUS",
            "Status proyek harus: completed, in_progress, atau planned.",
        );
    }

    let slug = payload
        .slug
        .as_deref()
        .map(slugify)
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| slugify(title));

    if slug.is_empty() {
        return json_error(400, "INVALID_SLUG", "Slug proyek tidak valid.");
    }

    let tech_stack_json = serde_json::to_string(&payload.tech_stack).unwrap_or_else(|_| "[]".into());
    let db = ctx.env.d1("DB")?;

    let result = db
        .prepare(
            "INSERT INTO projects (slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
             RETURNING id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at",
        )
        .bind(&[
            JsValue::from_str(&slug),
            JsValue::from_str(title),
            JsValue::from_str(summary),
            JsValue::from_str(category),
            JsValue::from_str(status),
            JsValue::from_str(&tech_stack_json),
            opt_str_to_js(&payload.thumbnail_url),
            opt_str_to_js(&payload.demo_url),
        ])?
        .first::<ProjectRow>(None)
        .await;

    match result {
        Ok(Some(row)) => json_response(&serde_json::json!({ "data": ProjectResponse::from(row) }), 201),
        Ok(None) => json_error(500, "CREATE_FAILED", "Gagal menyimpan proyek."),
        Err(err) => {
            let msg = err.to_string();
            if msg.contains("UNIQUE") {
                json_error(409, "DUPLICATE_SLUG", "Slug proyek sudah digunakan. Gunakan slug lain.")
            } else {
                json_error(500, "DB_ERROR", &msg)
            }
        }
    }
}

pub async fn update_project(mut req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let Ok(id) = ctx.param("id").map(String::as_str).unwrap_or("").parse::<i64>() else {
        return json_error(400, "INVALID_ID", "ID proyek harus berupa angka.");
    };

    let payload: ProjectPayload = match req.json().await {
        Ok(p) => p,
        Err(_) => return json_error(400, "INVALID_JSON", "Payload update proyek tidak valid."),
    };

    let status = payload.status.trim();
    if !is_valid_project_status(status) {
        return json_error(
            400,
            "INVALID_STATUS",
            "Status proyek harus: completed, in_progress, atau planned.",
        );
    }

    let slug = payload
        .slug
        .as_deref()
        .map(slugify)
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| slugify(payload.title.trim()));

    let tech_stack_json = serde_json::to_string(&payload.tech_stack).unwrap_or_else(|_| "[]".into());
    let db = ctx.env.d1("DB")?;

    let updated = db
        .prepare(
            "UPDATE projects
             SET slug = ?1, title = ?2, summary = ?3, category = ?4, status = ?5, tech_stack = ?6, thumbnail_url = ?7, demo_url = ?8
             WHERE id = ?9
             RETURNING id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at",
        )
        .bind(&[
            JsValue::from_str(&slug),
            JsValue::from_str(payload.title.trim()),
            JsValue::from_str(payload.summary.trim()),
            JsValue::from_str(payload.category.trim()),
            JsValue::from_str(status),
            JsValue::from_str(&tech_stack_json),
            opt_str_to_js(&payload.thumbnail_url),
            opt_str_to_js(&payload.demo_url),
            JsValue::from_f64(id as f64),
        ])?
        .first::<ProjectRow>(None)
        .await;

    match updated {
        Ok(Some(row)) => json_response(&serde_json::json!({ "data": ProjectResponse::from(row) }), 200),
        Ok(None) => json_error(404, "PROJECT_NOT_FOUND", "Proyek tidak ditemukan."),
        Err(err) => {
            let msg = err.to_string();
            if msg.contains("UNIQUE") {
                json_error(409, "DUPLICATE_SLUG", "Slug proyek sudah digunakan.")
            } else {
                json_error(500, "DB_ERROR", &msg)
            }
        }
    }
}

pub async fn delete_project(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let Ok(id) = ctx.param("id").map(String::as_str).unwrap_or("").parse::<i64>() else {
        return json_error(400, "INVALID_ID", "ID proyek harus berupa angka.");
    };

    let db = ctx.env.d1("DB")?;
    db.prepare("DELETE FROM projects WHERE id = ?1")
        .bind(&[JsValue::from_f64(id as f64)])?
        .run()
        .await?;

    json_response(&serde_json::json!({ "deleted": true, "id": id }), 200)
}

// ============================
// ROADMAPS CRUD
// ============================

pub async fn list_admin_roadmaps(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let db = ctx.env.d1("DB")?;
    let rows = db
        .prepare(
            "SELECT
                r.id, r.project_id, p.title AS project_title, p.slug AS project_slug, p.status AS project_status,
                r.milestone_title, r.description, r.target_quarter, r.progress_percent, r.created_at
             FROM project_roadmaps r
             INNER JOIN projects p ON p.id = r.project_id
             ORDER BY r.project_id ASC, r.id ASC",
        )
        .all()
        .await?
        .results::<RoadmapWithProjectRow>()?;

    json_response(&serde_json::json!({ "data": rows }), 200)
}

pub async fn create_roadmap(mut req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let payload: RoadmapPayload = match req.json().await {
        Ok(p) => p,
        Err(_) => return json_error(400, "INVALID_JSON", "Payload roadmap tidak valid."),
    };

    if payload.milestone_title.trim().is_empty() || payload.target_quarter.trim().is_empty() {
        return json_error(
            400,
            "VALIDATION_ERROR",
            "Judul milestone dan target kuartal wajib diisi.",
        );
    }
    if !(0..=100).contains(&payload.progress_percent) {
        return json_error(
            400,
            "INVALID_PROGRESS",
            "Persentase progres harus berada di rentang 0 sampai 100.",
        );
    }

    let db = ctx.env.d1("DB")?;
    let created = db
        .prepare(
            "INSERT INTO project_roadmaps (project_id, milestone_title, description, target_quarter, progress_percent)
             VALUES (?1, ?2, ?3, ?4, ?5)
             RETURNING id, project_id, milestone_title, description, target_quarter, progress_percent, created_at",
        )
        .bind(&[
            JsValue::from_f64(payload.project_id as f64),
            JsValue::from_str(payload.milestone_title.trim()),
            opt_str_to_js(&payload.description),
            JsValue::from_str(payload.target_quarter.trim()),
            JsValue::from_f64(payload.progress_percent as f64),
        ])?
        .first::<RoadmapRow>(None)
        .await?;

    json_response(&serde_json::json!({ "data": created }), 201)
}

pub async fn update_roadmap(mut req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let Ok(id) = ctx.param("id").map(String::as_str).unwrap_or("").parse::<i64>() else {
        return json_error(400, "INVALID_ID", "ID roadmap harus berupa angka.");
    };

    let payload: RoadmapPayload = match req.json().await {
        Ok(p) => p,
        Err(_) => return json_error(400, "INVALID_JSON", "Payload update roadmap tidak valid."),
    };

    if !(0..=100).contains(&payload.progress_percent) {
        return json_error(
            400,
            "INVALID_PROGRESS",
            "Persentase progres harus berada di rentang 0 sampai 100.",
        );
    }

    let db = ctx.env.d1("DB")?;
    let updated = db
        .prepare(
            "UPDATE project_roadmaps
             SET project_id = ?1, milestone_title = ?2, description = ?3, target_quarter = ?4, progress_percent = ?5
             WHERE id = ?6
             RETURNING id, project_id, milestone_title, description, target_quarter, progress_percent, created_at",
        )
        .bind(&[
            JsValue::from_f64(payload.project_id as f64),
            JsValue::from_str(payload.milestone_title.trim()),
            opt_str_to_js(&payload.description),
            JsValue::from_str(payload.target_quarter.trim()),
            JsValue::from_f64(payload.progress_percent as f64),
            JsValue::from_f64(id as f64),
        ])?
        .first::<RoadmapRow>(None)
        .await?;

    match updated {
        Some(row) => json_response(&serde_json::json!({ "data": row }), 200),
        None => json_error(404, "ROADMAP_NOT_FOUND", "Milestone roadmap tidak ditemukan."),
    }
}

pub async fn delete_roadmap(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let Ok(id) = ctx.param("id").map(String::as_str).unwrap_or("").parse::<i64>() else {
        return json_error(400, "INVALID_ID", "ID roadmap harus berupa angka.");
    };

    let db = ctx.env.d1("DB")?;
    db.prepare("DELETE FROM project_roadmaps WHERE id = ?1")
        .bind(&[JsValue::from_f64(id as f64)])?
        .run()
        .await?;

    json_response(&serde_json::json!({ "deleted": true, "id": id }), 200)
}

// ============================
// R2 MEDIA UPLOAD & LIBRARY
// ============================

pub async fn list_media(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let bucket = ctx.env.bucket("MEDIA")?;
    let listed = bucket.list().limit(100).execute().await?;

    let base_url = ctx
        .env
        .var("PUBLIC_MEDIA_BASE_URL")
        .map(|v| v.to_string())
        .unwrap_or_else(|_| "/media".to_string());

    let items: Vec<MediaItem> = listed
        .objects()
        .into_iter()
        .map(|obj| {
            let key = obj.key();
            MediaItem {
                url: format!("{}/{}", base_url.trim_end_matches('/'), key),
                key,
                size: obj.size() as usize,
                uploaded: obj.uploaded().to_string(),
            }
        })
        .collect();

    json_response(&serde_json::json!({ "data": items }), 200)
}

pub async fn upload_media(mut req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let form = match req.form_data().await {
        Ok(f) => f,
        Err(_) => {
            return json_error(
                400,
                "INVALID_MULTIPART",
                "Gunakan multipart/form-data dengan field bernama 'file'.",
            );
        }
    };

    let Some(FormEntry::File(file)) = form.get("file") else {
        return json_error(400, "MISSING_FILE", "Field 'file' wajib disertakan.");
    };

    let content_type = file.type_();
    let allowed = matches!(
        content_type.as_str(),
        "image/png" | "image/jpeg" | "image/webp" | "image/gif" | "image/avif"
    );
    if !allowed {
        return json_error(
            415,
            "UNSUPPORTED_MEDIA_TYPE",
            "Format file harus berupa gambar PNG, JPEG, WEBP, GIF, atau AVIF.",
        );
    }

    let bytes = file.bytes().await?;
    if bytes.is_empty() {
        return json_error(400, "EMPTY_FILE", "File gambar kosong.");
    }
    if bytes.len() > MAX_UPLOAD_BYTES {
        return json_error(
            413,
            "FILE_TOO_LARGE",
            "Ukuran gambar maksimal 5 MB.",
        );
    }

    let safe_name = sanitize_filename(&file.name());
    let timestamp = Date::now().as_millis();
    let key = format!("uploads/{}-{}", timestamp, safe_name);

    let bucket = ctx.env.bucket("MEDIA")?;
    bucket
        .put(&key, bytes)
        .http_metadata(HttpMetadata {
            content_type: Some(content_type),
            ..Default::default()
        })
        .execute()
        .await?;

    let base_url = ctx
        .env
        .var("PUBLIC_MEDIA_BASE_URL")
        .map(|v| v.to_string())
        .unwrap_or_else(|_| "/media".to_string());
    let url = format!("{}/{}", base_url.trim_end_matches('/'), key);

    json_response(&serde_json::json!({ "data": { "key": key, "url": url } }), 201)
}

pub async fn delete_media(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    if let Err(resp) = require_admin_access(&req, &ctx.env) {
        return Ok(resp);
    }

    let Some(raw_key) = ctx.param("key") else {
        return json_error(400, "MISSING_KEY", "Key file media wajib diisi.");
    };
    let key = raw_key.trim_start_matches('/');
    if key.is_empty() || key.contains("..") {
        return json_error(400, "INVALID_KEY", "Key file media tidak valid.");
    }

    let bucket = ctx.env.bucket("MEDIA")?;
    bucket.delete(key).await?;

    json_response(&serde_json::json!({ "deleted": true, "key": key }), 200)
}
