# Product Requirements Document (PRD): Website Portofolio & CMS Admin Panel Gendigital.id

**Versi:** 1.0  
**Tanggal:** 21 Desember 2026  
**Target Platform:** Web (Cloudflare Edge Network — Free Tier)  
**Bahasa Utama:** Rust (`workers-rs`)

---

## 1. Ringkasan Eksekutif & Tujuan
Dokumen ini merinci spesifikasi teknis dan fungsional untuk pengembangan website portofolio resmi **Gendigital.id** yang dilengkapi dengan **CMS Admin Panel** internal.

**Tujuan Utama:**
1. **Branding & Akuisisi Klien:** Menampilkan portofolio proyek selesai, layanan, serta transparansi *roadmap* proyek yang sedang/akan dikembangkan.
2. **Manajemen Konten Real-Time:** Memungkinkan tim internal mengelola promo aktif, proyek baru, dan progres *roadmap* secara mandiri tanpa perlu *rebuild* atau *deploy* ulang kode.
3. **Biaya Operasional Rp 0:** Memanfaatkan ekosistem gratis (Free Tier) dari Cloudflare dengan performa tinggi berbasis **Rust (WebAssembly / Edge Workers)**.

---

## 2. Arsitektur & Teknologi (Tech Stack)

| Lapisan | Teknologi | Fungsi & Alasan Pemilihan | Batas Kuota Gratis (Cloudflare) |
| :--- | :--- | :--- | :--- |
| **Backend & API** | **Rust (`workers-rs`)** di Cloudflare Workers | API CRUD cepat, ringan, dan aman di jaringan Edge. | 100.000 *request* / hari |
| **Database** | **Cloudflare D1** (SQLite Serverless) | Menyimpan data promo, proyek, dan *roadmap* secara relasional. | 5 GB storage, 5 juta *read*/hari, 100 ribu *write*/hari |
| **Penyimpanan Media** | **Cloudflare R2** | Menyimpan *banner* promo dan *thumbnail* proyek. | 10 GB storage, gratis *bandwidth/egress* |
| **Frontend & Admin UI** | **HTML + Tailwind CSS + HTMX** *(atau Leptos/Dioxus WASM)* | Ringan, cepat di-render, dan mudah dihubungkan ke API Rust. | Unlimited static assets (Cloudflare Pages/Workers) |
| **Autentikasi Admin** | **Cloudflare Access (Zero Trust)** | Mengunci rute `/admin/*` dan `/api/admin/*` via OTP Email/GitHub tanpa perlu membangun sistem auth manual. | Hingga 50 pengguna gratis |
| **Anti-Spam Form** | **Cloudflare Turnstile** | Proteksi formulir kontak dari bot (pengganti reCAPTCHA). | Gratis |

---

## 3. Spesifikasi Halaman User (Portofolio Publik — `gendigital.id`)

### 3.1. Navigasi Utama (Navbar)
* **Beranda** (`/`)
* **Portofolio** (`/projects`)
* **Roadmap** (`/roadmap`)
* **Promo** (`/promos`)
* **Tentang Kami** (`/about`)
* **Kontak / Mulai Proyek** (`#contact` — Tombol CTA utama)

### 3.2. Struktur Konten & Fitur
1. **Announcement Bar / Banner Promo (Dinamis dari `promos`):**
   * Tampil otomatis jika `is_active = 1` dan tanggal hari ini berada di antara `start_date` dan `end_date`.
   * Menampilkan judul promo, deskripsi singkat, gambar *banner* (R2), dan tombol CTA (`cta_link`).
2. **Hero Section:**
   * *Headline* utama layanan Gendigital.id (Web/App Development, AI/Computer Vision, Otomasi Sistem).
   * Dua tombol aksi: **"Lihat Portofolio"** dan **"Konsultasi Gratis"**.
3. **Layanan & Tech Stack:**
   * Kartu layanan inti dan daftar teknologi yang digunakan (Rust, Python, React/Next.js, Laravel, PyTorch/OpenCV, dll.).
4. **Showcase Portofolio (Dinamis dari `projects`):**
   * Filter berdasarkan **Kategori** dan **Status** (`completed`, `in_progress`, `planned`).
   * Kartu proyek menampilkan *thumbnail* (R2), judul, ringkasan, *badge* status, *tech stack*, dan tautan detail/demo.
   * **Halaman Detail (`/projects/:slug`):** Studi kasus lengkap, tautan demo, serta *roadmap* progres jika proyek berstatus `in_progress` atau `planned`.
5. **Roadmap & Perencanaan Proyek (Dinamis dari `project_roadmaps`):**
   * Menampilkan daftar *milestone* proyek berjalan/rencana, target kuartal (misal: `Q1 2027`), dan *progress bar* (`0% - 100%`).
6. **Formulir Kontak & Footer:**
   * Form input (Nama, Email/WhatsApp, Kebutuhan Proyek, Pesan) dengan validasi **Cloudflare Turnstile** yang diteruskan ke Telegram Bot / Email (Resend).
   * Tautan sosial media resmi (GitHub, LinkedIn, Instagram).

---

## 4. Spesifikasi Halaman CMS Admin Panel (`gendigital.id/admin`)

Akses dibatasi sepenuhnya menggunakan **Cloudflare Access (Zero Trust)** hanya untuk email tim Gendigital.id.

### 4.1. Menu Sidebar & Fungsionalitas
1. **Dashboard (`/admin`):**
   * 4 kartu ringkasan: Total Proyek Selesai, Proyek Sedang Berjalan, Proyek Direncanakan, dan Promo Aktif.
   * Daftar pembaruan data terakhir.
2. **Manajemen Promo (`/admin/promos`):**
   * Tabel daftar promo dengan *preview* gambar, periode tanggal, *toggle* cepat Aktif/Nonaktif, serta tombol Edit & Hapus.
   * Form tambah/edit: Judul, Deskripsi, *Upload Banner* (ke R2), *CTA Link*, Tanggal Mulai, Tanggal Berakhir.
3. **Manajemen Proyek (`/admin/projects`):**
   * Tabel proyek dengan filter status dan pencarian.
   * Form tambah/edit: Judul, *Slug* (otomatis), Kategori, Status (`completed` | `in_progress` | `planned`), Ringkasan/Studi Kasus, Tag *Tech Stack* (JSON), *Upload Thumbnail* (ke R2), dan URL Demo.
4. **Manajemen Roadmap (`/admin/roadmaps`):**
   * Daftar *milestone* yang dikelompokkan per proyek.
   * Form tambah/edit: Pilih Proyek (*dropdown*), Judul *Milestone*, Deskripsi, Target Kuartal, dan *Slider* Progres (`0% - 100%`).
5. **Pustaka Media (`/admin/media` — Opsional):**
   * Melihat dan menghapus file gambar yang tersimpan di bucket **Cloudflare R2** agar penyimpanan tetap efisien.

---

## 5. Skema Database (Cloudflare D1 / SQLite)

File migrasi: `migrations/0001_init.sql`

```sql
-- 1. Tabel Promo
CREATE TABLE IF NOT EXISTS promos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    banner_url TEXT,
    cta_link TEXT,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Tabel Proyek
CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('completed', 'in_progress', 'planned')),
    tech_stack TEXT NOT NULL DEFAULT '[]',
    thumbnail_url TEXT,
    demo_url TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3. Tabel Roadmap Proyek
CREATE TABLE IF NOT EXISTS project_roadmaps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    milestone_title TEXT NOT NULL,
    description TEXT,
    target_quarter TEXT NOT NULL,
    progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Indeks Optimasi Query
CREATE INDEX IF NOT EXISTS idx_promos_active ON promos(is_active, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_roadmaps_project ON project_roadmaps(project_id);
```

---

## 6. Spesifikasi API Endpoints (`workers-rs`)

### 6.1. Endpoint Publik (Read-Only & Kontak)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/promos` | Mengambil daftar promo aktif (`is_active = 1`). |
| `GET` | `/api/projects` | Mengambil seluruh daftar proyek (mendukung filter status). |
| `GET` | `/api/projects/:id/roadmaps` | Mengambil daftar *milestone* roadmap berdasarkan `project_id`. |
| `POST` | `/api/contact` | Memproses pesan form kontak (verifikasi Turnstile + kirim notifikasi). |

### 6.2. Endpoint Admin (Dilindungi Cloudflare Access)
| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/admin/promos` | Menambah promo baru. |
| `PUT` | `/api/admin/promos/:id` | Memperbarui data atau status aktif promo. |
| `DELETE` | `/api/admin/promos/:id` | Menghapus promo. |
| `POST` | `/api/admin/projects` | Menambah proyek baru. |
| `PUT` | `/api/admin/projects/:id` | Memperbarui informasi/status proyek. |
| `DELETE` | `/api/admin/projects/:id` | Menghapus proyek beserta *roadmap* terkait (cascade). |
| `POST` | `/api/admin/roadmaps` | Menambah *milestone* roadmap pada proyek tertentu. |
| `PUT` | `/api/admin/roadmaps/:id` | Memperbarui detail atau persentase progres *milestone*. |
| `DELETE` | `/api/admin/roadmaps/:id` | Menghapus *milestone* roadmap. |
| `POST` | `/api/admin/upload` | Mengunggah gambar ke Cloudflare R2 dan mengembalikan URL publik. |

---

## 7. Keamanan & Alur Deployment

### 7.1. Keamanan
* **Proteksi Rute Admin:** Konfigurasi kebijakan di Cloudflare Zero Trust untuk memblokir seluruh akses ke `gendigital.id/admin/*` dan `gendigital.id/api/admin/*` kecuali bagi email tim yang terdaftar.
* **Validasi Input:** Menggunakan *strict typing* Rust (`serde`) dan *parameterized query* (`stmt.bind(...)`) di D1 untuk mencegah SQL Injection.

### 7.2. Tahapan Deployment (CI/CD Gratis)
1. **Inisialisasi D1 & R2:** Buat database (`wrangler d1 create gendigital-db`) dan bucket media (`wrangler r2 bucket create gendigital-media`), lalu masukkan ID ke `wrangler.toml`.
2. **Migrasi Database:** Jalankan `wrangler d1 migrations apply gendigital-db --remote`.
3. **Build & Deploy Otomatis:** Gunakan **GitHub Actions** untuk menjalankan `worker-build --release` dan `wrangler deploy` setiap kali ada `git push` ke branch `main`.