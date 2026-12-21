-- Seed lokal promo awal (proyek terkurasi sudah masuk melalui migrasi 0002_seed_curated_projects.sql)
-- Jalankan: npx wrangler d1 migrations apply gendigital-db --local

INSERT OR IGNORE INTO promos (id, title, description, banner_url, cta_link, start_date, end_date, is_active)
VALUES (
    1,
    'Konsultasi & Audit Sistem Bisnis Gratis untuk UMKM',
    'Diskusikan kebutuhan aplikasi kasir, inventaris, atau website profil usaha Anda bersama tim Gendigital.id tanpa biaya awal.',
    NULL,
    'https://t.me/gendigital_id',
    '2026-01-01',
    '2027-12-31',
    1
);
