-- Fallback media storage di D1 saat bucket Cloudflare R2 belum diaktifkan di akun.
-- Begitu R2 (binding MEDIA) aktif, Worker otomatis menggunakan R2.
CREATE TABLE IF NOT EXISTS media_assets (
    key TEXT PRIMARY KEY,
    content_type TEXT NOT NULL,
    size INTEGER NOT NULL,
    data_base64 TEXT NOT NULL,
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);
