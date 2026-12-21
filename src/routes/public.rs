use serde::Deserialize;
use wasm_bindgen::JsValue;
use worker::*;

use crate::helpers::{json_error, json_response, today_wib_date, url_encode};
use crate::models::{
    ContactRequest, ContactResponse, ProjectDetailResponse, ProjectResponse, ProjectRow, PromoRow,
    RoadmapRow, RoadmapWithProjectRow, is_valid_project_status,
};

#[derive(Debug, Deserialize)]
struct TurnstileVerifyResponse {
    success: bool,
}

/// GET /api/promos — Mengambil daftar promo aktif berdasarkan tanggal hari ini (WIB).
pub async fn list_active_promos(_req: Request, ctx: RouteContext<()>) -> Result<Response> {
    let db = ctx.env.d1("DB")?;
    let today = today_wib_date();

    let rows = db
        .prepare(
            "SELECT id, title, description, banner_url, cta_link, start_date, end_date, is_active, created_at
             FROM promos
             WHERE is_active = 1 AND start_date <= ?1 AND end_date >= ?1
             ORDER BY id DESC",
        )
        .bind(&[JsValue::from_str(&today)])?
        .all()
        .await?
        .results::<PromoRow>()?;

    json_response(&serde_json::json!({ "data": rows, "date_wib": today }), 200)
}

/// GET /api/projects — Mengambil daftar proyek publik (mendukung ?status=... dan ?category=...).
pub async fn list_projects(req: Request, ctx: RouteContext<()>) -> Result<Response> {
    let db = ctx.env.d1("DB")?;
    let url = req.url()?;

    let mut status_filter: Option<String> = None;
    let mut category_filter: Option<String> = None;

    for (k, v) in url.query_pairs() {
        let trimmed = v.trim();
        if trimmed.is_empty() {
            continue;
        }
        match k.as_ref() {
            "status" => {
                if !is_valid_project_status(trimmed) {
                    return json_error(
                        400,
                        "INVALID_STATUS",
                        "Filter status harus salah satu dari: completed, in_progress, planned.",
                    );
                }
                status_filter = Some(trimmed.to_string());
            }
            "category" => {
                category_filter = Some(trimmed.to_string());
            }
            _ => {}
        }
    }

    const ORDER_CLAUSE: &str = "ORDER BY CASE slug
        WHEN 'hpp-pricing-smart' THEN 1
        WHEN 'smart-inventory-management' THEN 2
        WHEN 'sistem-monitoring-toko' THEN 3
        WHEN 'comparative-ocr-analysis' THEN 4
        WHEN 'sipadu-pengaduan-masyarakat' THEN 5
        WHEN 'benan-island-resort-booking' THEN 6
        ELSE 100
    END ASC, id DESC";

    let rows = match (status_filter, category_filter) {
        (Some(status), Some(category)) => db
            .prepare(&format!(
                "SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at
                 FROM projects
                 WHERE status = ?1 AND category = ?2
                 {}",
                ORDER_CLAUSE
            ))
            .bind(&[JsValue::from_str(&status), JsValue::from_str(&category)])?
            .all()
            .await?
            .results::<ProjectRow>()?,
        (Some(status), None) => db
            .prepare(&format!(
                "SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at
                 FROM projects
                 WHERE status = ?1
                 {}",
                ORDER_CLAUSE
            ))
            .bind(&[JsValue::from_str(&status)])?
            .all()
            .await?
            .results::<ProjectRow>()?,
        (None, Some(category)) => db
            .prepare(&format!(
                "SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at
                 FROM projects
                 WHERE category = ?1
                 {}",
                ORDER_CLAUSE
            ))
            .bind(&[JsValue::from_str(&category)])?
            .all()
            .await?
            .results::<ProjectRow>()?,
        (None, None) => db
            .prepare(&format!(
                "SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at
                 FROM projects
                 {}",
                ORDER_CLAUSE
            ))
            .all()
            .await?
            .results::<ProjectRow>()?,
    };

    let data: Vec<ProjectResponse> = rows.into_iter().map(ProjectResponse::from).collect();
    json_response(&serde_json::json!({ "data": data }), 200)
}

/// GET /api/projects/:slug — Detail proyek berdasarkan slug beserta daftar milestone roadmap.
pub async fn get_project_by_slug(_req: Request, ctx: RouteContext<()>) -> Result<Response> {
    let Some(slug) = ctx.param("slug") else {
        return json_error(400, "MISSING_SLUG", "Parameter slug wajib diisi.");
    };

    let db = ctx.env.d1("DB")?;
    let project_row = db
        .prepare(
            "SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, created_at
             FROM projects
             WHERE slug = ?1
             LIMIT 1",
        )
        .bind(&[JsValue::from_str(slug)])?
        .first::<ProjectRow>(None)
        .await?;

    let Some(row) = project_row else {
        return json_error(404, "PROJECT_NOT_FOUND", "Proyek tidak ditemukan.");
    };

    let roadmaps = db
        .prepare(
            "SELECT id, project_id, milestone_title, description, target_quarter, progress_percent, created_at
             FROM project_roadmaps
             WHERE project_id = ?1
             ORDER BY id ASC",
        )
        .bind(&[JsValue::from_f64(row.id as f64)])?
        .all()
        .await?
        .results::<RoadmapRow>()?;

    let detail = ProjectDetailResponse {
        project: ProjectResponse::from(row),
        roadmaps,
    };

    json_response(&serde_json::json!({ "data": detail }), 200)
}

/// GET /api/projects/:id/roadmaps — Mengambil milestone roadmap berdasarkan project_id.
pub async fn list_project_roadmaps(_req: Request, ctx: RouteContext<()>) -> Result<Response> {
    let Some(id_str) = ctx.param("id") else {
        return json_error(400, "MISSING_ID", "Parameter id proyek wajib diisi.");
    };
    let Ok(project_id) = id_str.parse::<i64>() else {
        return json_error(400, "INVALID_ID", "Parameter id proyek harus berupa angka.");
    };

    let db = ctx.env.d1("DB")?;
    let rows = db
        .prepare(
            "SELECT id, project_id, milestone_title, description, target_quarter, progress_percent, created_at
             FROM project_roadmaps
             WHERE project_id = ?1
             ORDER BY id ASC",
        )
        .bind(&[JsValue::from_f64(project_id as f64)])?
        .all()
        .await?
        .results::<RoadmapRow>()?;

    json_response(&serde_json::json!({ "data": rows }), 200)
}

/// GET /api/roadmaps — Seluruh milestone roadmap publik beserta info proyek terkait.
pub async fn list_all_roadmaps(_req: Request, ctx: RouteContext<()>) -> Result<Response> {
    let db = ctx.env.d1("DB")?;
    let rows = db
        .prepare(
            "SELECT
                r.id,
                r.project_id,
                p.title AS project_title,
                p.slug AS project_slug,
                p.status AS project_status,
                r.milestone_title,
                r.description,
                r.target_quarter,
                r.progress_percent,
                r.created_at
             FROM project_roadmaps r
             INNER JOIN projects p ON p.id = r.project_id
             ORDER BY r.target_quarter ASC, r.id ASC",
        )
        .all()
        .await?
        .results::<RoadmapWithProjectRow>()?;

    json_response(&serde_json::json!({ "data": rows }), 200)
}

/// POST /api/contact — Validasi input, verifikasi Cloudflare Turnstile, kirim ke Telegram Bot (jika aktif),
/// dan kembalikan tautan langsung ke https://t.me/gendigital_id.
pub async fn submit_contact(mut req: Request, ctx: RouteContext<()>) -> Result<Response> {
    let payload: ContactRequest = match req.json().await {
        Ok(data) => data,
        Err(_) => {
            return json_error(400, "INVALID_JSON", "Format payload kontak tidak valid.");
        }
    };

    let name = payload.name.trim();
    let contact = payload.contact.trim();
    let service = payload.service.trim();
    let message = payload.message.trim();

    if name.len() < 2 || contact.len() < 3 || message.len() < 5 {
        return json_error(
            400,
            "VALIDATION_ERROR",
            "Mohon lengkapi nama, kontak (Telegram/WhatsApp/Email), dan pesan kebutuhan proyek Anda.",
        );
    }

    // 1. Verifikasi Cloudflare Turnstile jika TURNSTILE_SECRET_KEY dikonfigurasi di secrets
    if let Ok(secret) = ctx.env.secret("TURNSTILE_SECRET_KEY") {
        let token = payload.turnstile_token.as_deref().unwrap_or("").trim();
        if token.is_empty() {
            return json_error(
                400,
                "TURNSTILE_REQUIRED",
                "Verifikasi anti-bot Turnstile diperlukan sebelum mengirim pesan.",
            );
        }

        let verified = verify_turnstile(&secret.to_string(), token).await?;
        if !verified {
            return json_error(
                403,
                "TURNSTILE_FAILED",
                "Verifikasi anti-bot gagal. Silakan muat ulang dan coba lagi.",
            );
        }
    }

    let telegram_base = ctx
        .env
        .var("TELEGRAM_URL")
        .map(|v| v.to_string())
        .unwrap_or_else(|_| "https://t.me/gendigital_id".to_string());

    let formatted_text = format!(
        "Halo Tim Gendigital.id,\nNama: {}\nKontak: {}\nKebutuhan: {}\nPesan: {}",
        name,
        contact,
        if service.is_empty() { "Konsultasi Umum" } else { service },
        message
    );

    let telegram_url = format!("{}?text={}", telegram_base, url_encode(&formatted_text));

    // 2. Teruskan notifikasi ke Telegram Bot API jika secret tersedia
    let mut delivered_via_bot = false;
    if let (Ok(bot_token), Ok(chat_id)) = (
        ctx.env.secret("TELEGRAM_BOT_TOKEN"),
        ctx.env.secret("TELEGRAM_CHAT_ID"),
    ) {
        let bot_message = format!(
            "Pesan Baru dari Website Gendigital.id\n\nNama: {}\nKontak: {}\nKebutuhan: {}\nPesan:\n{}",
            name,
            contact,
            if service.is_empty() { "Konsultasi Umum" } else { service },
            message
        );
        delivered_via_bot =
            send_telegram_bot(&bot_token.to_string(), &chat_id.to_string(), &bot_message)
                .await
                .unwrap_or(false);
    }

    console_log!(
        "{}",
        serde_json::json!({
            "event": "contact_submitted",
            "service": service,
            "delivered_via_bot": delivered_via_bot
        })
    );

    let response = ContactResponse {
        ok: true,
        delivered_via_bot,
        telegram_url,
        message: if delivered_via_bot {
            "Pesan Anda telah diteruskan ke tim Gendigital.id. Anda juga dapat langsung melanjutkan diskusi di Telegram @gendigital_id.".to_string()
        } else {
            "Ringkasan pesan Anda siap. Silakan lanjutkan pengiriman langsung melalui Telegram @gendigital_id.".to_string()
        },
    };

    json_response(&response, 200)
}

/// GET /media/*key — Menyajikan gambar yang tersimpan di Cloudflare R2 bucket MEDIA.
pub async fn serve_media(_req: Request, ctx: RouteContext<()>) -> Result<Response> {
    let Some(raw_key) = ctx.param("key") else {
        return json_error(400, "MISSING_KEY", "Nama file media tidak valid.");
    };
    let key = raw_key.trim_start_matches('/');
    if key.is_empty() || key.contains("..") {
        return json_error(400, "INVALID_KEY", "Path file media tidak diizinkan.");
    }

    let bucket = ctx.env.bucket("MEDIA")?;
    let Some(object) = bucket.get(key).execute().await? else {
        return json_error(404, "MEDIA_NOT_FOUND", "File media tidak ditemukan.");
    };

    let Some(body) = object.body() else {
        return json_error(404, "MEDIA_EMPTY", "Isi file media kosong.");
    };

    let bytes = body.bytes().await?;
    let content_type = object
        .http_metadata()
        .content_type
        .unwrap_or_else(|| "application/octet-stream".to_string());

    let mut resp = Response::from_bytes(bytes)?;
    let headers = resp.headers_mut();
    headers.set("Content-Type", &content_type)?;
    headers.set("Cache-Control", "public, max-age=31536000, immutable")?;
    Ok(resp)
}

async fn verify_turnstile(secret: &str, token: &str) -> Result<bool> {
    let body = serde_json::json!({
        "secret": secret,
        "response": token
    })
    .to_string();

    let headers = Headers::new();
    headers.set("Content-Type", "application/json")?;

    let mut init = RequestInit::new();
    init.with_method(Method::Post)
        .with_headers(headers)
        .with_body(Some(JsValue::from_str(&body)));

    let request = Request::new_with_init(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        &init,
    )?;
    let mut resp = Fetch::Request(request).send().await?;
    let parsed: TurnstileVerifyResponse = resp.json().await?;
    Ok(parsed.success)
}

async fn send_telegram_bot(bot_token: &str, chat_id: &str, text: &str) -> Result<bool> {
    let url = format!("https://api.telegram.org/bot{}/sendMessage", bot_token);
    let body = serde_json::json!({
        "chat_id": chat_id,
        "text": text
    })
    .to_string();

    let headers = Headers::new();
    headers.set("Content-Type", "application/json")?;

    let mut init = RequestInit::new();
    init.with_method(Method::Post)
        .with_headers(headers)
        .with_body(Some(JsValue::from_str(&body)));

    let request = Request::new_with_init(&url, &init)?;
    let resp = Fetch::Request(request).send().await?;
    Ok(resp.status_code() >= 200 && resp.status_code() < 300)
}
