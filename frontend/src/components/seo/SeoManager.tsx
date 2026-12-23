import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { BRAND } from '@/lib/constants';
import { useI18n } from '@/lib/i18n';

const BASE_URL = BRAND.domain; // https://gendigital.my.id
const DEFAULT_OG_IMAGE = `${BASE_URL}/brand/logo-horizontal-light.png`;
const JSONLD_ID = 'gendigital-website-jsonld';

export interface SeoConfig {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  noindex?: boolean;
  includeWebsiteJsonLd?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function toAbsoluteUrl(pathOrUrl: string): string {
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${BASE_URL}${normalized}`;
}

export function applySeo(config: SeoConfig) {
  const canonicalUrl = toAbsoluteUrl(config.path === '/' ? '/' : config.path.replace(/\/+$/, ''));
  const ogImage = config.image ? toAbsoluteUrl(config.image) : DEFAULT_OG_IMAGE;

  document.title = config.title;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', config.description);
  upsertMeta('name', 'robots', config.noindex ? 'noindex, nofollow' : 'index, follow');

  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', BRAND.name);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:title', config.title);
  upsertMeta('property', 'og:description', config.description);
  upsertMeta('property', 'og:image', ogImage);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', config.title);
  upsertMeta('name', 'twitter:description', config.description);
  upsertMeta('name', 'twitter:image', ogImage);

  const existingJsonLd = document.getElementById(JSONLD_ID);
  if (config.includeWebsiteJsonLd) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: BRAND.name,
      alternateName: `${BRAND.name} — Solusi Aplikasi Digital`,
      url: `${BASE_URL}/`,
      inLanguage: ['id-ID', 'en-US'],
      sameAs: [BRAND.telegramUrl, BRAND.instagramUrl, BRAND.tiktokUrl],
      publisher: {
        '@type': 'Organization',
        name: BRAND.name,
        url: `${BASE_URL}/`,
        logo: `${BASE_URL}/brand/shortcut-icon-512.png`,
        sameAs: [BRAND.telegramUrl, BRAND.instagramUrl, BRAND.tiktokUrl],
      },
    };
    const scriptEl = existingJsonLd ?? document.createElement('script');
    scriptEl.id = JSONLD_ID;
    scriptEl.setAttribute('type', 'application/ld+json');
    scriptEl.textContent = JSON.stringify(schema);
    if (!existingJsonLd) {
      document.head.appendChild(scriptEl);
    }
  } else if (existingJsonLd) {
    existingJsonLd.remove();
  }
}

export function usePageSeo(config: SeoConfig | null) {
  useEffect(() => {
    if (!config) return;
    applySeo(config);
  }, [
    config?.title,
    config?.description,
    config?.path,
    config?.image,
    config?.noindex,
    config?.includeWebsiteJsonLd,
  ]);
}

/**
 * Mengelola canonical URL, Open Graph, meta description, robots, dan JSON-LD WebSite
 * secara otomatis mengikuti route aktif di seluruh aplikasi.
 */
export function RouteSeoManager() {
  const { pathname } = useLocation();
  const { t } = useI18n();

  useEffect(() => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

    if (cleanPath.startsWith('/admin')) {
      applySeo({
        title: `CMS Admin — ${BRAND.name}`,
        description: t(
          'Panel manajemen konten internal Gendigital.id.',
          'Internal content management panel for Gendigital.id.',
        ),
        path: cleanPath,
        noindex: true,
      });
      return;
    }

    if (cleanPath === '/') {
      applySeo({
        title: t(
          'Gendigital.id — Solusi Aplikasi Digital',
          'Gendigital.id — Digital Application Solutions',
        ),
        description: t(
          'Gendigital.id adalah partner solusi aplikasi digital untuk pengembangan web & aplikasi bisnis, AI/Computer Vision, cloud & backend, serta otomasi sistem di Indonesia.',
          'Gendigital.id is a digital solutions partner for web & business applications, AI/Computer Vision, cloud & backend, and system automation in Indonesia.',
        ),
        path: '/',
        includeWebsiteJsonLd: true,
      });
      return;
    }

    if (cleanPath === '/projects') {
      applySeo({
        title: t('Portofolio Proyek — Gendigital.id', 'Project Portfolio — Gendigital.id'),
        description: t(
          'Katalog produk resmi dan studi kasus proyek Gendigital.id: aplikasi web UMKM, PWA inventaris, AI/Computer Vision OCR, dan otomasi sistem.',
          'Curated portfolio of Gendigital.id official products and case studies across web apps, SME PWA tools, AI/Computer Vision OCR, and automation.',
        ),
        path: '/projects',
      });
      return;
    }

    if (cleanPath.startsWith('/projects/')) {
      // Halaman detail proyek akan menimpa title/description/image begitu data proyek termuat
      applySeo({
        title: t('Detail Proyek — Gendigital.id', 'Project Details — Gendigital.id'),
        description: t(
          'Studi kasus dan detail teknis proyek pengembangan perangkat lunak oleh Gendigital.id.',
          'Case study and technical overview of a software project built by Gendigital.id.',
        ),
        path: cleanPath,
      });
      return;
    }

    if (cleanPath === '/promos') {
      applySeo({
        title: t('Promo & Program — Gendigital.id', 'Promos & Programs — Gendigital.id'),
        description: t(
          'Penawaran aktif dan program dukungan digitalisasi Gendigital.id untuk UMKM, bisnis, dan kolaborasi proyek.',
          'Active offers and digitalization programs from Gendigital.id for SMEs, businesses, and project collaborations.',
        ),
        path: '/promos',
      });
      return;
    }

    if (cleanPath === '/about') {
      applySeo({
        title: t('Tentang Kami — Gendigital.id', 'About Us — Gendigital.id'),
        description: t(
          'Mengenal Gendigital.id — partner solusi aplikasi digital untuk UMKM, pemilik bisnis, dan tim operasional di Indonesia.',
          'About Gendigital.id — your digital application partner for SMEs, business owners, and operational teams in Indonesia.',
        ),
        path: '/about',
      });
      return;
    }

    if (cleanPath === '/terms') {
      applySeo({
        title: t('Ketentuan Layanan — Gendigital.id', 'Terms of Service — Gendigital.id'),
        description: t(
          'Ketentuan Layanan resmi penggunaan website profil, katalog portofolio, dan layanan konsultasi Gendigital.id.',
          'Official Terms of Service governing the Gendigital.id website, portfolio catalog, and consultation services.',
        ),
        path: '/terms',
      });
      return;
    }

    if (cleanPath === '/privacy') {
      applySeo({
        title: t('Kebijakan Privasi — Gendigital.id', 'Privacy Policy — Gendigital.id'),
        description: t(
          'Kebijakan Privasi Gendigital.id mengenai pengumpulan, penggunaan, dan pelindungan data pribadi sesuai UU PDP.',
          'Gendigital.id Privacy Policy explaining how visitor and client data is collected, used, and protected.',
        ),
        path: '/privacy',
      });
      return;
    }

    applySeo({
      title: t('Halaman Tidak Ditemukan — Gendigital.id', 'Page Not Found — Gendigital.id'),
      description: t(
        'Halaman yang Anda cari tidak tersedia di Gendigital.id.',
        'The page you are looking for is not available on Gendigital.id.',
      ),
      path: cleanPath,
      noindex: true,
    });
  }, [pathname, t]);

  return null;
}
