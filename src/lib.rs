mod helpers;
mod models;
mod routes;

use serde::Deserialize;
use worker::*;

use crate::helpers::{json_error, today_wib_date};
use crate::routes::{admin, public};

const CANONICAL_ORIGIN: &str = "https://gendigital.my.id";

#[derive(Deserialize)]
struct SitemapProjectRow {
    slug: String,
    created_at: Option<String>,
}

fn is_public_page_path(path: &str) -> bool {
    !(path.starts_with("/api/")
        || path.starts_with("/media/")
        || path.starts_with("/admin")
        || path.starts_with("/assets/")
        || path.starts_with("/brand/")
        || path == "/sw.js"
        || path == "/manifest.webmanifest")
}

fn robots_txt_response() -> Result<Response> {
    let body = format!(
        "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: {}/sitemap.xml\n",
        CANONICAL_ORIGIN
    );
    let mut res = Response::ok(body)?;
    res.headers_mut().set("Content-Type", "text/plain; charset=utf-8")?;
    res.headers_mut().set("Cache-Control", "public, max-age=3600")?;
    Ok(res)
}

async fn sitemap_xml_response(env: &Env) -> Result<Response> {
    let today = today_wib_date();
    let static_paths = [
        ("/", "1.0", "weekly"),
        ("/projects", "0.9", "weekly"),
        ("/promos", "0.8", "weekly"),
        ("/about", "0.8", "monthly"),
        ("/terms", "0.4", "yearly"),
        ("/privacy", "0.4", "yearly"),
    ];

    let mut entries = String::new();
    for (p, priority, freq) in static_paths {
        entries.push_str(&format!(
            "  <url>\n    <loc>{}{}</loc>\n    <lastmod>{}</lastmod>\n    <changefreq>{}</changefreq>\n    <priority>{}</priority>\n  </url>\n",
            CANONICAL_ORIGIN, p, today, freq, priority
        ));
    }

    if let Ok(db) = env.d1("DB") {
        if let Ok(all) = db
            .prepare("SELECT slug, created_at FROM projects ORDER BY id ASC")
            .all()
            .await
        {
            if let Ok(rows) = all.results::<SitemapProjectRow>() {
                for row in rows {
                    let slug = row.slug.trim();
                    if slug.is_empty() {
                        continue;
                    }
                    let lastmod = row
                        .created_at
                        .as_deref()
                        .filter(|s| s.len() >= 10)
                        .map(|s| &s[..10])
                        .unwrap_or(&today);
                    entries.push_str(&format!(
                        "  <url>\n    <loc>{}/projects/{}</loc>\n    <lastmod>{}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n",
                        CANONICAL_ORIGIN, slug, lastmod
                    ));
                }
            }
        }
    }

    let xml = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{}</urlset>\n",
        entries
    );
    let mut res = Response::ok(xml)?;
    res.headers_mut().set("Content-Type", "application/xml; charset=utf-8")?;
    res.headers_mut().set("Cache-Control", "public, max-age=3600")?;
    Ok(res)
}

#[event(fetch)]
async fn fetch(req: Request, env: Env, _ctx: Context) -> Result<Response> {
    console_error_panic_hook::set_once();

    let url = req.url()?;
    let path = url.path().to_string();
    let method = req.method().to_string();
    let host = url.host_str().unwrap_or_default().to_ascii_lowercase();
    let is_workers_dev = host.ends_with(".workers.dev");
    let is_www = host == "www.gendigital.my.id";

    // Cegah duplikasi indeks dari *.workers.dev & www.gendigital.my.id untuk GET halaman publik
    if (is_workers_dev || is_www) && (method == "GET" || method == "HEAD") && is_public_page_path(&path) {
        let query = url
            .query()
            .map(|q| format!("?{}", q))
            .unwrap_or_default();
        let target = format!("{}{}{}", CANONICAL_ORIGIN, path, query);
        let mut res = Response::empty()?.with_status(301);
        res.headers_mut().set("Location", &target)?;
        res.headers_mut().set("X-Robots-Tag", "noindex, nofollow")?;
        res.headers_mut().set("Cache-Control", "public, max-age=3600")?;
        return Ok(res);
    }

    if path == "/robots.txt" && (method == "GET" || method == "HEAD") {
        return robots_txt_response();
    }

    if path == "/sitemap.xml" && (method == "GET" || method == "HEAD") {
        return sitemap_xml_response(&env).await;
    }

    if !path.starts_with("/api/") && !path.starts_with("/media/") {
        if let Ok(assets) = env.assets("ASSETS") {
            let mut asset_res = assets.fetch_request(req).await?;
            if is_workers_dev || path.starts_with("/admin") {
                asset_res.headers_mut().set("X-Robots-Tag", "noindex, nofollow")?;
            }
            return Ok(asset_res);
        }
    }

    let router = Router::new();

    let response = router
        // Health check
        .get_async("/api/health", |_req, _ctx| async move {
            Response::from_json(&serde_json::json!({
                "status": "ok",
                "service": "gendigital-web",
                "runtime": "workers-rs"
            }))
        })
        // Public API (Read-Only + Contact + Media)
        .get_async("/api/promos", public::list_active_promos)
        .get_async("/api/projects", public::list_projects)
        .get_async("/api/projects/:id/roadmaps", public::list_project_roadmaps)
        .get_async("/api/projects/:slug", public::get_project_by_slug)
        .get_async("/api/roadmaps", public::list_all_roadmaps)
        .post_async("/api/contact", public::submit_contact)
        .get_async("/media/*key", public::serve_media)
        // Admin API (Dilindungi Cloudflare Access / Zero Trust)
        .get_async("/api/admin/dashboard", admin::get_dashboard)
        .get_async("/api/admin/promos", admin::list_admin_promos)
        .post_async("/api/admin/promos", admin::create_promo)
        .put_async("/api/admin/promos/:id", admin::update_promo)
        .delete_async("/api/admin/promos/:id", admin::delete_promo)
        .get_async("/api/admin/projects", admin::list_admin_projects)
        .post_async("/api/admin/projects", admin::create_project)
        .put_async("/api/admin/projects/:id", admin::update_project)
        .delete_async("/api/admin/projects/:id", admin::delete_project)
        .get_async("/api/admin/roadmaps", admin::list_admin_roadmaps)
        .post_async("/api/admin/roadmaps", admin::create_roadmap)
        .put_async("/api/admin/roadmaps/:id", admin::update_roadmap)
        .delete_async("/api/admin/roadmaps/:id", admin::delete_roadmap)
        .get_async("/api/admin/media", admin::list_media)
        .post_async("/api/admin/upload", admin::upload_media)
        .delete_async("/api/admin/media/*key", admin::delete_media)
        .run(req, env)
        .await;

    match response {
        Ok(res) => Ok(res),
        Err(err) => {
            console_error!(
                "{}",
                serde_json::json!({
                    "event": "unhandled_worker_error",
                    "method": method,
                    "path": path,
                    "error": err.to_string()
                })
            );
            json_error(500, "INTERNAL_ERROR", "Terjadi kesalahan internal pada server.")
        }
    }
}
