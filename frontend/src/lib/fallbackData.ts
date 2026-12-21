import type { Project, ProjectRoadmap, Promo } from './types';

export const FALLBACK_PROMOS: Promo[] = [
  {
    id: 1,
    title: 'Konsultasi & Audit Sistem Bisnis Gratis untuk UMKM',
    description:
      'Diskusikan kebutuhan aplikasi kasir, inventaris, atau website profil usaha Anda bersama tim Gendigital.id tanpa biaya awal.',
    banner_url: null,
    cta_link: 'https://t.me/gendigital_id',
    start_date: '2026-01-01',
    end_date: '2027-12-31',
    is_active: 1,
    created_at: '2026-12-21 00:00:00',
  },
];

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: 1,
    slug: 'hpp-pricing-smart',
    title: 'HPP & Pricing Smart',
    summary:
      'Produk resmi Gendigital.id. Aplikasi PWA berbasis web untuk membantu UMKM mengelola data barang, menghitung Harga Pokok Produksi (HPP), dan menentukan estimasi harga jual serta margin keuntungan. Dilengkapi enkripsi AES-256, penyimpanan lokal IndexedDB, backup terenkripsi, laporan CSV, dan dukungan offline.',
    category: 'Web App / PWA',
    status: 'completed',
    tech_stack: ['JavaScript', 'PWA', 'IndexedDB', 'AES-256', 'Offline-First', 'CSV Export'],
    thumbnail_url: null,
    demo_url: 'https://github.com/Shdyt13/Aplikasi-Cek-HPP',
    created_at: '2026-12-21 00:00:00',
  },
  {
    id: 2,
    slug: 'smart-inventory-management',
    title: 'Smart Inventory Management',
    summary:
      'Produk resmi Gendigital.id. Aplikasi PWA local-first untuk kontrol inventaris dan stok UMKM yang bekerja offline melalui IndexedDB. Mendukung pelacakan produk dan stok, stock opname, label barcode/QR, laporan CSV/PDF, backup ZIP terenkripsi AES-256-GCM, serta lisensi perangkat berbasis Cloudflare Workers dan D1.',
    category: 'Web App / Edge PWA',
    status: 'completed',
    tech_stack: [
      'JavaScript',
      'PWA',
      'IndexedDB',
      'AES-256-GCM',
      'Cloudflare Workers',
      'Cloudflare D1',
    ],
    thumbnail_url: null,
    demo_url: 'https://github.com/Shdyt13/smart-inventory-manajement',
    created_at: '2026-12-21 00:00:00',
  },
  {
    id: 3,
    slug: 'sistem-monitoring-toko',
    title: 'Sistem Monitoring Toko',
    summary:
      'Sistem informasi web untuk memantau ketersediaan produk dan jam operasional toko. Mencakup manajemen stok berbasis batch dan tanggal kedaluwarsa, portal supplier, serta katalog pelanggan, dengan deployment berbasis Docker.',
    category: 'Web App / Retail Ops',
    status: 'completed',
    tech_stack: ['PHP', 'CodeIgniter 3', 'Bootstrap 5', 'Docker'],
    thumbnail_url: null,
    demo_url: 'https://github.com/Shdyt13/Sistem-Monitoring-Toko',
    created_at: '2026-12-21 00:00:00',
  },
  {
    id: 4,
    slug: 'comparative-ocr-analysis',
    title: 'Comparative OCR Analysis',
    summary:
      'Dashboard benchmarking untuk mengevaluasi dan memvisualisasikan performa, CER (Character Error Rate), serta WER (Word Error Rate) dari berbagai engine OCR (Tesseract, EasyOCR, dan PaddleOCR) pada beragam kondisi gambar.',
    category: 'AI / Computer Vision',
    status: 'completed',
    tech_stack: ['Python', 'FastAPI', 'React', 'Tesseract', 'EasyOCR', 'PaddleOCR'],
    thumbnail_url: null,
    demo_url: 'https://github.com/Shdyt13/comparative-ocr-analysis',
    created_at: '2026-12-21 00:00:00',
  },
  {
    id: 5,
    slug: 'sipadu-pengaduan-masyarakat',
    title: 'SIPADU (Sistem Pengaduan Masyarakat)',
    summary:
      'Aplikasi web pengelolaan keluhan publik yang dilengkapi pemberitahuan otomatis via WhatsApp, pembuatan laporan PDF otomatis, dan kesiapan deployment berbasis Docker.',
    category: 'Web App / Automation',
    status: 'completed',
    tech_stack: ['PHP', 'CodeIgniter 3', 'WhatsApp Notification', 'PDF Generator', 'Docker'],
    thumbnail_url: null,
    demo_url: 'https://github.com/Shdyt13/Sistem-Informasi-Pengaduan-Masyarakat-SIPADU-',
    created_at: '2026-12-21 00:00:00',
  },
  {
    id: 6,
    slug: 'benan-island-resort-booking',
    title: 'Benan Island Resort Booking',
    summary:
      'Prototipe sistem pemesanan full-stack untuk Benan Island Resort yang mencakup dashboard admin terintegrasi, alur simulasi pembayaran, dan pembuatan E-Ticket.',
    category: 'Web App / Booking Prototype',
    status: 'completed',
    tech_stack: ['PHP', 'Laravel Blade', 'Admin Dashboard', 'E-Ticket'],
    thumbnail_url: null,
    demo_url: 'https://github.com/Shdyt13/benan-resort-booking',
    created_at: '2026-12-21 00:00:00',
  },
];

export const FALLBACK_ROADMAPS: ProjectRoadmap[] = [];
