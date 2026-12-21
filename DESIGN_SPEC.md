# Design Spec — Gendigital.id Web & CMS Admin Panel

Dokumen ini adalah pedoman desain baku (*single source of truth*) untuk seluruh pengembangan antarmuka **Gendigital.id** (halaman publik dan CMS Admin Panel) guna menjaga konsistensi merek dan mencegah *AI Slop*.

---

## 1. Karakter Visual per Permukaan

| Permukaan | Arah Gaya Visual | Tujuan Utama |
| :--- | :--- | :--- |
| **Portofolio Publik (`gendigital.id`)** | **Swiss / Neo-Grotesque Editorial Minimalism** | Kredibilitas lapangan, kejelasan layanan untuk UMKM & pemilik bisnis, grid arsitektural tegas, layout asimetris. |
| **CMS Admin Panel (`gendigital.id/admin`)** | **Industrial / Technical Utilitarian** + *Tone-based Surface Elevation* | Kecepatan operasional CRUD (Promo, Proyek, Roadmap, Media R2), kepadatan informasi rapi, kejelasan status data. |

---

## 2. Sistem Token Warna (Tetap)

Merujuk resmi ke `brand_assets/brand_guidelines_gendigital_id.md` dengan proporsi **60% netral / 25% utama / 15% aksen** (khusus elemen status menggunakan warna semantik terukur hanya saat ada sinyal data):

```css
:root {
  /* Neutral Surfaces (Light Editorial & Admin) */
  --bg-canvas: #FFFFFF;
  --bg-subtle: #F8FAFC;
  --bg-surface: #FFFFFF;
  --bg-surface-muted: #F1F5F9;

  /* Dark Contrast Blocks (Hero / Footer / Dark Accent) */
  --bg-ink: #020617;          /* Deep Midnight Navy */
  --bg-ink-elevated: #0B1224; /* Tone-elevated panel di atas #020617 */
  --border-ink: rgba(255, 255, 255, 0.10);

  /* Brand & Typography */
  --brand-navy: #0B1844;      /* Primary Navy — judul & ikon utama */
  --brand-royal: #1E6BFF;     /* Royal Blue — 1 aksen utama CTA & tautan */
  --brand-royal-hover: #1557D6;
  --brand-cyan-dark: #00A8FF; /* Bright Cyan — piksel puncak dark mode / indikator aktif */
  --brand-cyan-light: #42B0FF;/* Sky Cyan — piksel puncak light mode */

  /* Text & Hairline Borders */
  --text-primary: #0B1844;
  --text-secondary: #334155;
  --text-muted: #64748B;
  --border-subtle: #E2E8F0;
  --border-strong: #CBD5E1;

  /* Functional Status Colors (Hanya untuk sinyal data nyata) */
  --status-completed-bg: #ECFDF5;
  --status-completed-fg: #047857;
  --status-completed-border: #A7F3D0;

  --status-progress-bg: #EFF6FF;
  --status-progress-fg: #1D4ED8;
  --status-progress-border: #BFDBFE;

  --status-planned-bg: #FEFCE8;
  --status-planned-fg: #A16207;
  --status-planned-border: #FDE68A;

  --status-danger-bg: #FEF2F2;
  --status-danger-fg: #B91C1C;
  --status-danger-border: #FECACA;
}
```

---

## 3. Tipografi & Skala Spasi

* **Font Utama (Display, Heading, & Body UI):** `Plus Jakarta Sans` (`400` / `500` / `600` / `700` / `800`) — *tracking* rapat `-0.025em` s.d. `-0.04em` untuk judul besar, lebar kolom bacaan `60ch–75ch`, kontras minimal WCAG AA (`>= 4.5:1`).
* **Aset Visual Utama (Hero & Dashboard):** Menggunakan **logo resmi Gendigital.id** (`logo-vertical-light.png` / `logo-horizontal-light.png`), bukan karakter/maskot animasi voxel.
* **Monospace Operasional:** `JetBrains Mono` (`400` / `500`) — untuk *slug*, target kuartal (`Q1 2027`), persentase progres (`75%`), tag *tech stack*, ID, dan *timestamp* WIB.
* **Tagline Resmi:** `SOLUSI APLIKASI DIGITAL` (kapital penuh, `letter-spacing: 0.24em`).
* **Angka Stabil:** Wajib `font-variant-numeric: tabular-nums` pada metrik dashboard, persentase roadmap, tanggal, dan tabel.
* **Skala Spasi:** Kelipatan ketat `4px` / `8px`.
* **Hierarki Sudut (Radius):** Kompak (`4px–8px`) dengan aturan `radius dalam = radius luar - padding` (contoh: kartu `rounded-[8px]` + `p-1` → elemen dalam `rounded-[4px]`).
* **Border:** Garis tipis `1px solid` (*hairline border*) sebagai pemisah utama.

---

## 4. Larangan Eksplisit (Anti-AI Slop)

1. **Dilarang** memakai gradien ungu-indigo-pink-cyan pada tombol, teks judul, atau latar belakang.
2. **Dilarang** memakai *glassmorphism* dekoratif (`backdrop-blur` berlebihan), *glowing orbs/blobs*, atau tumpukan `shadow-lg`/`shadow-2xl`.
3. **Dilarang** membuat layout generik *centered hero + 3 kartu fitur identik + bento grid paksaan*.
4. **Dilarang** menyeragamkan seluruh elemen dengan `rounded-2xl`/`rounded-3xl`.
5. **Dilarang** memakai teks pemasaran abstrak/klise (*"Transformasi Revolusioner Masa Depan"*) atau angka statistik palsu (*counter* dekoratif).
6. **Dilarang** mengubah warna 3 kotak piksel logo di luar palet biru resmi (`#1E6BFF`, `#00A8FF`, `#42B0FF`).

---

## 5. Aturan Motion & Micro-Interaction (`motion/react` + CSS)

Gunakan kurva easing tajam `cubic-bezier(0.22, 1, 0.36, 1)` dengan durasi fungsional singkat:

* **Reduced Motion (Wajib Global):** Bungkus aplikasi dengan `<MotionConfig reducedMotion="user">` dan `@media (prefers-reduced-motion: reduce)` — gerak spasial diganti *fade* singkat/instan.
* **Morph (Utama):** State tombol form kontak, simpan CMS, upload R2, dan *toggle* promo (`Idle` → `Loading` → `Sukses/Gagal`).
* **Exit Animation (Utama):** Tutup banner promo, modal/drawer CMS, dan toast keluar lebih cepat (`120–150ms`) daripada masuk (`200–220ms`).
* **Shared Element (Selektif):** Transisi kartu proyek → detail proyek (`/projects/:slug`) via CSS View Transitions / `layoutId`.
* **Layout Animation (Selektif):** Pergeseran halus (`layout`) saat filter kategori/status proyek atau perubahan baris tabel CMS.
* **Stagger (Dibatasi):** Maksimal `30ms` per item untuk daftar pendek (`<= 8` item); dilarang pada *scroll-reveal* berulang.
* **Rolling Numbers (Dibatasi):** Hanya untuk perubahan data live (geser *slider* roadmap / update metrik CMS), dilarang sebagai animasi dekoratif landing page.
* **Spring (Minimal):** Hanya untuk *toggle switch* & *slider* dengan redaman tinggi (tanpa *bounce* memantul).

---

## 6. Wajib UI States pada Setiap Modul Data

Setiap halaman/komponen yang memuat data API wajib mengimplementasikan 4 kondisi:
1. **Skeleton Loading:** Menyerupai struktur kartu/baris asli (tanpa spinner generik di tengah layar kosong).
2. **Empty State:** Informatif + CTA langkah pertama (mis. *"Belum ada proyek pada filter ini — Reset Filter"* atau *"Tambah Proyek Pertama"* di CMS).
3. **Error State:** Pesan lugas + tombol *Coba Lagi* (dan fallback tautan langsung Telegram `https://t.me/gendigital_id` pada form kontak).
4. **Interactive States:** `hover`, `focus-visible` (ring `#1E6BFF` 2px offset), `active`, dan `disabled` yang jelas.

---

## 7. Contoh Komponen Acuan (Project Row / Card Editorial)

```tsx
// Acuan komponen: sudut kompak 8px, hairline border 1px, tanpa shadow-lg,
// tipografi Plus Jakarta Sans + Inter + JetBrains Mono (tabular-nums).
export function ProjectCardReference({ project }: { project: Project }) {
  return (
    <article className="group flex flex-col border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded-[8px] p-5 transition-colors duration-200 hover:border-[var(--brand-royal)]">
      <div className="aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
        {/* Thumbnail R2 atau placeholder grid arsitektural */}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
          {project.category}
        </span>
        <StatusBadge status={project.status} />
      </div>
      <h3 className="mt-2 font-display text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)]">
        {project.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {project.summary}
      </p>
      <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t border-[var(--border-subtle)]">
        {project.tech_stack.map((tech) => (
          <span key={tech} className="font-mono text-[11px] px-2 py-0.5 rounded-[4px] bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]">
            {tech}
          </span>
        ))}
      </div>
    </article>
  );
}
```
