# Gendigital.id — Official Web Portfolio & CMS Admin

Website resmi portofolio layanan dan CMS Admin internal untuk **Gendigital.id** (*Solusi Aplikasi Digital*), dibangun dengan arsitektur **Cloudflare Workers + D1 + React 19 + TypeScript + Tailwind CSS v4 + Three.js**.

- **Live Public Site:** https://gendigital-web.gendigital-id.workers.dev/
- **Live CMS Admin:** https://gendigital-web.gendigital-id.workers.dev/admin
- **Kontak Resmi:** [Telegram (@gendigital_id)](https://t.me/gendigital_id) · [Instagram](https://www.instagram.com/gendigital_id?lqvp=cDlkdGljNGQ1dDlo) · [TikTok](https://www.tiktok.com/@gendigital.id?_r=1&_t=ZS-9CQ9p2YNwqV)

---

## Fitur Utama

### Halaman Publik
- **Editorial Anti-AI-Slop UI:** Desain berbasis palet resmi Biru–Putih Gendigital.id, tipografi `Plus Jakarta Sans` + `JetBrains Mono`, mode Terang/Gelap (*Light/Dark*), serta dukungan dwi-bahasa **ID | EN**.
- **Logo 3D Interaktif (Three.js):** Ekstrusi 3D logo inisial `G` resmi Gendigital.id yang responsif terhadap kursor & sentuhan, adaptif terhadap tema terang/gelap.
- **Portofolio Terkurasi (6 Proyek):** Menampilkan 2 produk resmi Gendigital.id (*HPP & Pricing Smart*, *Smart Inventory Management*) di Beranda serta katalog lengkap 6 studi kasus dengan filter kategori di `/projects` dan halaman detail `/projects/:slug`.
- **Responsif Penuh + Mobile Bottom Bar:** Tata letak bebas scroll horizontal di laptop, tablet, dan ponsel dengan navigasi *bottom bar* khusus perangkat mobile.
- **Formulir Konsultasi Telegram:** Pengiriman pesan terformat langsung ke `@gendigital_id` (mendukung verifikasi opsional Cloudflare Turnstile & Telegram Bot).

### Panel CMS Admin (`/admin`)
- **Proteksi Autentikasi:** Halaman login khusus `/admin/login` (mendukung Basic Auth via Worker secrets `ADMIN_USERNAME` / `ADMIN_PASSWORD` dan Cloudflare Access Zero Trust).
- **Manajemen Konten Terpusat:** Mengelola data yang tampil di sisi publik — **Dashboard**, **Promo**, **Proyek**, dan **Pustaka Media** (Cloudflare R2 dengan fallback otomatis ke D1 saat R2 belum aktif).
- **Install Shortcut (PWA):** Dukungan install aplikasi ke Desktop / Home Screen (`manifest.webmanifest` + `sw.js`) menggunakan ikon resmi Gendigital.id serta unduhan shortcut Windows `.url`.

---

## Struktur Direktori

```text
gendigital-web/
├── frontend/                 # React 19 + Vite + TypeScript + Tailwind CSS v4 + Three.js
│   ├── public/
│   │   ├── brand/            # Logo resmi & ikon PWA Gendigital.id
│   │   ├── manifest.webmanifest
│   │   └── sw.js
│   └── src/
│       ├── components/       # Layout, UI, 3D Canvas, dan komponen Admin
│       ├── lib/              # API client, Auth, i18n, Theme, React Query
│       └── pages/            # Halaman Publik & Panel Admin
├── worker/                   # Cloudflare Worker API entrypoint (TypeScript)
│   └── index.ts
├── src/                      # Implementasi backend Rust (workers-rs)
├── migrations/               # Skema & seed idempoten Cloudflare D1
├── wrangler.toml             # Konfigurasi Cloudflare Workers, Assets, & D1
├── DESIGN_SPEC.md            # Panduan desain & design tokens
└── PRD_System.md             # Product Requirements Document
```

---

## Pengembangan Lokal

### Prasyarat
- Node.js 20+ & npm
- Akun Cloudflare (untuk deploy & migrasi D1 remote)

### 1. Instalasi Dependensi Frontend
```bash
npm --prefix frontend install
```

### 2. Jalankan Server Pengembangan
```bash
npm --prefix frontend run dev
```
Aplikasi tersedia di `http://localhost:5173/` (halaman admin di `http://localhost:5173/admin`).

### 3. Build Produksi
```bash
npm --prefix frontend run build
```

---

## Migrasi Database & Deployment Cloudflare

### Terapkan Migrasi D1
```bash
# Lokal
npx wrangler d1 migrations apply gendigital-db --local

# Remote (Produksi)
npx wrangler d1 migrations apply gendigital-db --remote
```

### Deploy ke Cloudflare Workers
```bash
npm --prefix frontend run build
npx wrangler deploy
```

### Konfigurasi Opsional (Secrets & R2)
- **Ubah Kredensial Admin (Produksi):**
  ```bash
  npx wrangler secret put ADMIN_USERNAME
  npx wrangler secret put ADMIN_PASSWORD
  ```
- **Aktifkan Cloudflare R2 (Batas Upload 5 MB):** Aktifkan R2 di Cloudflare Dashboard, buat bucket `gendigital-media`, lalu *uncomment* blok `[[r2_buckets]]` di `wrangler.toml` dan jalankan ulang `npx wrangler deploy`.
- **Cloudflare Turnstile / Telegram Bot (Opsional):** Tambahkan secret `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, dan `TELEGRAM_CHAT_ID` via `npx wrangler secret put`.
