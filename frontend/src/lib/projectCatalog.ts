import type { Locale } from './i18n';
import type { Project } from './types';

export type PortfolioCategoryFilter = 'all' | 'web-app' | 'ai-cv' | 'automation';

interface CuratedMeta {
  officialProduct?: boolean;
  prototype?: boolean;
  code: string;
  summaryId: string;
  summaryEn: string;
}

const CURATED_PROJECT_META: Record<string, CuratedMeta> = {
  'hpp-pricing-smart': {
    officialProduct: true,
    code: 'GD-01 // PWA',
    summaryId:
      'Produk resmi Gendigital.id. Aplikasi PWA berbasis web untuk membantu UMKM mengelola data barang, menghitung Harga Pokok Produksi (HPP), dan menentukan estimasi harga jual serta margin keuntungan. Dilengkapi enkripsi AES-256, penyimpanan lokal IndexedDB, backup terenkripsi, laporan CSV, dan dukungan offline.',
    summaryEn:
      'Official Gendigital.id product. Web-based PWA helping SMEs manage product data, calculate Cost of Goods Sold (COGS/HPP), and estimate selling prices and profit margins. Built with AES-256 encryption, IndexedDB local storage, encrypted backups, CSV reports, and offline support.',
  },
  'smart-inventory-management': {
    officialProduct: true,
    code: 'GD-02 // EDGE PWA',
    summaryId:
      'Produk resmi Gendigital.id. Aplikasi PWA local-first untuk kontrol inventaris dan stok UMKM yang bekerja offline melalui IndexedDB. Mendukung pelacakan produk dan stok, stock opname, label barcode/QR, laporan CSV/PDF, backup ZIP terenkripsi AES-256-GCM, serta lisensi perangkat berbasis Cloudflare Workers dan D1.',
    summaryEn:
      'Official Gendigital.id product. Local-first PWA for SME inventory control working offline via IndexedDB. Features product and stock tracking, stock opname, barcode/QR labels, CSV/PDF reports, AES-256-GCM encrypted ZIP backups, and Cloudflare Workers/D1 device licensing.',
  },
  'sistem-monitoring-toko': {
    code: 'CASE-03 // RETAIL OPS',
    summaryId:
      'Sistem informasi web untuk memantau ketersediaan produk dan jam operasional toko. Mencakup manajemen stok berbasis batch dan tanggal kedaluwarsa, portal supplier, serta katalog pelanggan, dengan deployment berbasis Docker.',
    summaryEn:
      'Web-based store monitoring system for product availability and operating hours. Includes batch and expiration-based stock management, a supplier portal, and a customer catalog, packaged for Docker deployment.',
  },
  'comparative-ocr-analysis': {
    code: 'CASE-04 // AI & CV',
    summaryId:
      'Dashboard benchmarking untuk mengevaluasi dan memvisualisasikan performa, CER (Character Error Rate), serta WER (Word Error Rate) dari berbagai engine OCR (Tesseract, EasyOCR, dan PaddleOCR) pada beragam kondisi gambar.',
    summaryEn:
      'Benchmarking dashboard to evaluate and visualize performance, CER (Character Error Rate), and WER (Word Error Rate) across multiple OCR engines (Tesseract, EasyOCR, and PaddleOCR) under varying image conditions.',
  },
  'sipadu-pengaduan-masyarakat': {
    code: 'CASE-05 // AUTOMATION',
    summaryId:
      'Aplikasi web pengelolaan keluhan publik yang dilengkapi pemberitahuan otomatis via WhatsApp, pembuatan laporan PDF otomatis, dan kesiapan deployment berbasis Docker.',
    summaryEn:
      'Public complaint management web application featuring automated WhatsApp notifications, automated PDF generation, and Docker-based deployment.',
  },
  'benan-island-resort-booking': {
    prototype: true,
    code: 'PROTO-06 // HOSPITALITY',
    summaryId:
      'Prototipe sistem pemesanan full-stack untuk Benan Island Resort yang mencakup dashboard admin terintegrasi, alur simulasi pembayaran, dan pembuatan E-Ticket.',
    summaryEn:
      'Full-stack booking system prototype for Benan Island Resort featuring an integrated admin dashboard, payment simulation, and E-Ticket generation.',
  },
};

export function isOfficialProduct(slug: string): boolean {
  return Boolean(CURATED_PROJECT_META[slug]?.officialProduct);
}

export function isPrototypeProject(project: Pick<Project, 'slug' | 'category'>): boolean {
  return (
    Boolean(CURATED_PROJECT_META[project.slug]?.prototype) ||
    project.category.toLowerCase().includes('prototype')
  );
}

export function getProjectCode(project: Pick<Project, 'slug' | 'category'>): string {
  return CURATED_PROJECT_META[project.slug]?.code ?? project.category.toUpperCase();
}

export function getLocalizedProjectSummary(
  project: Pick<Project, 'slug' | 'summary'>,
  locale: Locale,
): string {
  const meta = CURATED_PROJECT_META[project.slug];
  if (!meta) return project.summary;
  return locale === 'en' ? meta.summaryEn : meta.summaryId;
}

export function matchesPortfolioCategory(
  project: Pick<Project, 'category'>,
  filter: PortfolioCategoryFilter,
): boolean {
  if (filter === 'all') return true;
  const cat = project.category.toLowerCase();
  if (filter === 'web-app') return cat.includes('web app');
  if (filter === 'ai-cv') return cat.includes('ai') || cat.includes('computer vision');
  if (filter === 'automation') return cat.includes('automation') || cat.includes('otomasi');
  return true;
}

export function isGithubUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return url.toLowerCase().includes('github.com');
}
