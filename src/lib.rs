mod helpers;
mod models;
mod routes;

use worker::*;

use crate::helpers::json_error;
use crate::routes::{admin, public};

#[event(fetch)]
async fn fetch(req: Request, env: Env, _ctx: Context) -> Result<Response> {
    console_error_panic_hook::set_once();

    let path = req.path();
    let method = req.method().to_string();

    if !path.starts_with("/api/") && !path.starts_with("/media/") {
        if let Ok(assets) = env.assets("ASSETS") {
            return assets.fetch_request(req).await;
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
