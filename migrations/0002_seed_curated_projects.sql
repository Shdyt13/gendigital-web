-- Migrasi 0002: Seed 6 Proyek Terkurasi Gendigital.id (Idempotent)
-- 2 Produk Resmi Gendigital.id + 4 Proyek Kapabilitas Bisnis/AI/Otomasi

-- Bersihkan data dummy lama jika ada
DELETE FROM projects
WHERE slug IN (
    'smart-inventory-vision',
    'kasir-umkm-cloud',
    'otomasi-order-whatsapp-telegram',
    'portal-booking-layanan-lokal'
);

-- 1. HPP & Pricing Smart [Produk Resmi Gendigital.id]
INSERT INTO projects (slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url)
VALUES (
    'hpp-pricing-smart',
    'HPP & Pricing Smart',
    'Produk resmi Gendigital.id. Aplikasi PWA berbasis web untuk membantu UMKM mengelola data barang, menghitung Harga Pokok Produksi (HPP), dan menentukan estimasi harga jual serta margin keuntungan. Dilengkapi enkripsi AES-256, penyimpanan lokal IndexedDB, backup terenkripsi, laporan CSV, dan dukungan offline.',
    'Web App / PWA',
    'completed',
    '["JavaScript","PWA","IndexedDB","AES-256","Offline-First","CSV Export"]',
    NULL,
    'https://github.com/Shdyt13/Aplikasi-Cek-HPP'
)
ON CONFLICT(slug) DO UPDATE SET
    title = excluded.title,
    summary = excluded.summary,
    category = excluded.category,
    status = excluded.status,
    tech_stack = excluded.tech_stack,
    thumbnail_url = COALESCE(projects.thumbnail_url, excluded.thumbnail_url),
    demo_url = excluded.demo_url;

-- 2. Smart Inventory Management [Produk Resmi Gendigital.id]
INSERT INTO projects (slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url)
VALUES (
    'smart-inventory-management',
    'Smart Inventory Management',
    'Produk resmi Gendigital.id. Aplikasi PWA local-first untuk kontrol inventaris dan stok UMKM yang bekerja offline melalui IndexedDB. Mendukung pelacakan produk dan stok, stock opname, label barcode/QR, laporan CSV/PDF, backup ZIP terenkripsi AES-256-GCM, serta lisensi perangkat berbasis Cloudflare Workers dan D1.',
    'Web App / Edge PWA',
    'completed',
    '["JavaScript","PWA","IndexedDB","AES-256-GCM","Cloudflare Workers","Cloudflare D1"]',
    NULL,
    'https://github.com/Shdyt13/smart-inventory-manajement'
)
ON CONFLICT(slug) DO UPDATE SET
    title = excluded.title,
    summary = excluded.summary,
    category = excluded.category,
    status = excluded.status,
    tech_stack = excluded.tech_stack,
    thumbnail_url = COALESCE(projects.thumbnail_url, excluded.thumbnail_url),
    demo_url = excluded.demo_url;

-- 3. Sistem Monitoring Toko [Showcase Retail & UMKM]
INSERT INTO projects (slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url)
VALUES (
    'sistem-monitoring-toko',
    'Sistem Monitoring Toko',
    'Sistem informasi web untuk memantau ketersediaan produk dan jam operasional toko. Mencakup manajemen stok berbasis batch dan tanggal kedaluwarsa, portal supplier, serta katalog pelanggan, dengan deployment berbasis Docker.',
    'Web App / Retail Ops',
    'completed',
    '["PHP","CodeIgniter 3","Bootstrap 5","Docker"]',
    NULL,
    'https://github.com/Shdyt13/Sistem-Monitoring-Toko'
)
ON CONFLICT(slug) DO UPDATE SET
    title = excluded.title,
    summary = excluded.summary,
    category = excluded.category,
    status = excluded.status,
    tech_stack = excluded.tech_stack,
    thumbnail_url = COALESCE(projects.thumbnail_url, excluded.thumbnail_url),
    demo_url = excluded.demo_url;

-- 4. Comparative OCR Analysis [Showcase AI / Computer Vision]
INSERT INTO projects (slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url)
VALUES (
    'comparative-ocr-analysis',
    'Comparative OCR Analysis',
    'Dashboard benchmarking untuk mengevaluasi dan memvisualisasikan performa, CER (Character Error Rate), serta WER (Word Error Rate) dari berbagai engine OCR (Tesseract, EasyOCR, dan PaddleOCR) pada beragam kondisi gambar.',
    'AI / Computer Vision',
    'completed',
    '["Python","FastAPI","React","Tesseract","EasyOCR","PaddleOCR"]',
    NULL,
    'https://github.com/Shdyt13/comparative-ocr-analysis'
)
ON CONFLICT(slug) DO UPDATE SET
    title = excluded.title,
    summary = excluded.summary,
    category = excluded.category,
    status = excluded.status,
    tech_stack = excluded.tech_stack,
    thumbnail_url = COALESCE(projects.thumbnail_url, excluded.thumbnail_url),
    demo_url = excluded.demo_url;

-- 5. SIPADU — Sistem Informasi Pengaduan Masyarakat [Showcase System Automation]
INSERT INTO projects (slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url)
VALUES (
    'sipadu-pengaduan-masyarakat',
    'SIPADU (Sistem Pengaduan Masyarakat)',
    'Aplikasi web pengelolaan keluhan publik yang dilengkapi pemberitahuan otomatis via WhatsApp, pembuatan laporan PDF otomatis, dan kesiapan deployment berbasis Docker.',
    'Web App / Automation',
    'completed',
    '["PHP","CodeIgniter 3","WhatsApp Notification","PDF Generator","Docker"]',
    NULL,
    'https://github.com/Shdyt13/Sistem-Informasi-Pengaduan-Masyarakat-SIPADU-'
)
ON CONFLICT(slug) DO UPDATE SET
    title = excluded.title,
    summary = excluded.summary,
    category = excluded.category,
    status = excluded.status,
    tech_stack = excluded.tech_stack,
    thumbnail_url = COALESCE(projects.thumbnail_url, excluded.thumbnail_url),
    demo_url = excluded.demo_url;

-- 6. Benan Island Resort Booking [Showcase Prototipe Hospitality]
INSERT INTO projects (slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url)
VALUES (
    'benan-island-resort-booking',
    'Benan Island Resort Booking',
    'Prototipe sistem pemesanan full-stack untuk Benan Island Resort yang mencakup dashboard admin terintegrasi, alur simulasi pembayaran, dan pembuatan E-Ticket.',
    'Web App / Booking Prototype',
    'completed',
    '["PHP","Laravel Blade","Admin Dashboard","E-Ticket"]',
    NULL,
    'https://github.com/Shdyt13/benan-resort-booking'
)
ON CONFLICT(slug) DO UPDATE SET
    title = excluded.title,
    summary = excluded.summary,
    category = excluded.category,
    status = excluded.status,
    tech_stack = excluded.tech_stack,
    thumbnail_url = COALESCE(projects.thumbnail_url, excluded.thumbnail_url),
    demo_url = excluded.demo_url;
