export const BRAND = {
  name: 'Gendigital.id',
  tagline: 'SOLUSI APLIKASI DIGITAL',
  domain: 'https://gendigital.my.id',
  telegramUrl: 'https://t.me/gendigital_id',
  telegramHandle: '@gendigital_id',
  instagramUrl: 'https://www.instagram.com/gendigital_id?lqvp=cDlkdGljNGQ1dDlo',
  tiktokUrl: 'https://www.tiktok.com/@gendigital.id?_r=1&_t=ZS-9CQ9p2YNwqV',
} as const;

export function buildTelegramDeepLink(params: {
  name?: string;
  contact?: string;
  service?: string;
  message?: string;
}): string {
  const lines = [
    'Halo Tim Gendigital.id,',
    params.name ? `Nama: ${params.name}` : null,
    params.contact ? `Kontak: ${params.contact}` : null,
    params.service ? `Kebutuhan: ${params.service}` : null,
    params.message ? `Pesan: ${params.message}` : null,
  ].filter(Boolean);

  if (lines.length <= 1) {
    return BRAND.telegramUrl;
  }

  return `${BRAND.telegramUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
}
