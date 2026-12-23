# Gendigital.id — Official Web Portfolio & CMS Admin

Website profil resmi, katalog portofolio, dan CMS Admin internal untuk **Gendigital.id** (*Solusi Aplikasi Digital*). Dibangun dengan **React 19 + TypeScript + Tailwind CSS v4 + Three.js + Motion** dan dijalankan di **Cloudflare Workers + D1**.

- **Live Public Site:** https://gendigital.my.id/ *(cadangan Workers: https://gendigital-web.gendigital-id.workers.dev/)*
- **Live CMS Admin:** https://gendigital.my.id/admin
- **Dokumen Legal:** [Ketentuan Layanan](/terms) · [Kebijakan Privasi](/privacy)
- **Kontak & Media Sosial:** [Telegram (@gendigital_id)](https://t.me/gendigital_id) · [Instagram](https://www.instagram.com/gendigital_id?lqvp=cDlkdGljNGQ1dDlo) · [TikTok](https://www.tiktok.com/@gendigital.id?_r=1&_t=ZS-9CQ9p2YNwqV)

---

## Fitur Utama

### Halaman Publik
- **Editorial Anti-AI-Slop UI:** Palet resmi Biru–Putih Gendigital.id, tipografi `Plus Jakarta Sans` + `JetBrains Mono` (`tabular-nums`), garis pemisah section arsitektural, mode **Terang & Gelap**, serta dukungan dwi-bahasa **ID | EN**.
- **Logo 3D Interaktif (Three.js):** Ekstrusi 3D logo inisial `G` resmi Gendigital.id yang merespons gerakan kursor/sentuhan dan otomatis adaptif pada tema terang maupun gelap.
- **Layanan & Teknologi Utama:** Kartu layanan dilengkapi ilustrasi vektor 3D isometrik adaptif (*Web & App*, *AI & CV*, *Cloud & Backend*, *Automation*) serta chip taktil **Teknologi Utama** yang luas.
- **Portofolio Terkurasi (6 Proyek, Rasio Seragam `16:10`):** Menampilkan 2 produk resmi Gendigital.id (*HPP & Pricing Smart* & *Smart Inventory Management*) di Beranda, serta katalog lengkap 6 studi kasus dengan filter kategori di `/projects` dan halaman detail `/projects/:slug`.
- **Motion Craft & Interaksi Halus:** Easing `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`), stagger `50 ms` per item, efek tekan tombol `scale(0.96)` dengan *spring-back*, durasi `200–300 ms`, origin dialog/menu dari tombol yang di-tap, serta dukungan `prefers-reduced-motion`.
- **Responsif Penuh + Mobile Bottom Bar:** Tata letak bebas scroll horizontal di laptop, tablet, dan ponsel, dengan *bottom navigation bar* dan footer ringkas pada perangkat mobile.
- **Formulir Konsultasi Telegram & Validasi:** Validasi input inline (nama, kontak `@telegram`/WA/email, ringkasan pesan) dengan *loading state* tombol yang langsung menyiapkan chat terformat ke `@gendigital_id`.
- **Halaman Legal Lengkap (`/terms` & `/privacy`):** Ketentuan Layanan (11 pasal) dan Kebijakan Privasi selaras UU PDP (10 bagian) dengan *sticky table of contents* dan dwi-bahasa **ID | EN**.

### Panel CMS Admin (`/admin`)
- **Proteksi Autentikasi:** Halaman login khusus `/admin/login` (Basic Auth yang dapat di-override via Worker secrets `ADMIN_USERNAME` / `ADMIN_PASSWORD`, serta dukungan Cloudflare Access Zero Trust).
- **Manajemen Konten Sinkron dengan Publik:** Mengelola **Dashboard**, **Promo**, **Proyek**, dan **Pustaka Media** (Cloudflare R2 dengan fallback otomatis ke D1 saat R2 belum diaktifkan), dengan tampilan kartu vertikal khusus mobile tanpa scroll ke samping.
- **Validasi Menyeluruh & Button Loading State:** Validasi client-side & server-side untuk format gambar (`PNG`, `JPG/JPEG`, `WEBP`, `GIF`, `AVIF`), ukuran file, URL, slug, serta rentang tanggal promo (`end_date >= start_date`), dilengkapi panduan rasio gambar (`16:10` untuk Proyek, `4:3` untuk Promo) dan `LoadingButton` anti *double-submit*.
- **Install Shortcut (PWA):** Penangkapan event `beforeinstallprompt` secara global sejak awal muat (`pwaInstall.ts`), service worker *network-first* (`sw.js`), ikon resmi Gendigital.id (`192×192`, `512×512`, `maskable`, `apple-touch-icon`), serta unduhan shortcut desktop `.url` untuk Windows.

---

## Struktur Direktori

```text
gendigital-web/
├── frontend/                 # React 19 + Vite + TypeScript + Tailwind CSS v4 + Three.js
│   ├── public/
│   │   ├── brand/            # Logo resmi & ikon PWA Gendigital.id
│   │   ├── manifest.webmanifest
│   │   └── sw.js             # Service worker PWA (network-first)
│   └── src/
│       ├── components/       # Layout, UI, LoadingButton, ServiceIllustrations, 3D Canvas, Admin
│       ├── lib/              # API client, Auth, Validation, Motion, PWA Install, i18n, Theme
│       └── pages/            # Publik (Home, Projects, Promos, About, Terms, Privacy) & Admin
├── worker/                   # Cloudflare Worker API entrypoint (TypeScript)
│   └── index.ts
├── src/                      # Implementasi backend Rust (workers-rs)
├── migrations/               # Skema & seed idempoten Cloudflare D1 (0001–0003)
├── wrangler.toml             # Konfigurasi Workers, Custom Domain, Static Assets, & D1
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
Aplikasi tersedia di `http://localhost:5173/` (panel admin di `http://localhost:5173/admin`).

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

### Konfigurasi Produksi Opsional
- **Ubah Kredensial Admin:**
  ```bash
  npx wrangler secret put ADMIN_USERNAME
  npx wrangler secret put ADMIN_PASSWORD
  ```
- **Aktifkan Cloudflare R2 (Batas Upload 5 MB):** Aktifkan R2 di Cloudflare Dashboard, buat bucket `gendigital-media`, lalu *uncomment* blok `[[r2_buckets]]` di `wrangler.toml` dan jalankan ulang `npx wrangler deploy`.
- **Cloudflare Turnstile / Telegram Bot:** Tambahkan secret `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, dan `TELEGRAM_CHAT_ID` via `npx wrangler secret put`.
- **Catatan Shortcut Chrome di HP Xiaomi/MIUI:** Pastikan izin **Pintasan layar utama (*Home screen shortcuts*)** untuk Chrome aktif di *Setelan → Aplikasi → Chrome → Izin lainnya*.
