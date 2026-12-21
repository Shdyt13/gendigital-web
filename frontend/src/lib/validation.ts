import type { Locale } from './i18n';
import type { ProjectInput, PromoInput } from './types';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif'] as const;

export const IMAGE_ACCEPT_ATTR = ALLOWED_IMAGE_MIME_TYPES.join(',');

// 900 KB untuk mode fallback D1 (naik otomatis hingga 5 MB saat R2 aktif di Worker)
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const RECOMMENDED_D1_MAX_BYTES = 900 * 1024;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  fieldErrors: Record<string, string>;
}

function pick(locale: Locale, idText: string, enText: string): string {
  return locale === 'en' ? enText : idText;
}

export function isValidUrlOrMediaPath(raw: string | null | undefined): boolean {
  const val = (raw ?? '').trim();
  if (!val) return true; // opsional
  if (val.startsWith('/media/') || val.startsWith('/brand/')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Validasi file gambar sebelum diunggah ke server/R2/D1 */
export function validateImageFile(file: File, locale: Locale = 'id'): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  if (!file || file.size === 0) {
    const msg = pick(locale, 'File gambar kosong atau rusak.', 'Image file is empty or corrupted.');
    errors.push(msg);
    fieldErrors.file = msg;
    return { valid: false, errors, fieldErrors };
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type);

  if (!hasValidMime && !hasValidExt) {
    const msg = pick(
      locale,
      `Format file "${file.name}" tidak didukung. Gunakan PNG, JPG, WEBP, GIF, atau AVIF.`,
      `Unsupported file format "${file.name}". Please use PNG, JPG, WEBP, GIF, or AVIF.`,
    );
    errors.push(msg);
    fieldErrors.file = msg;
  }

  if (file.size > MAX_IMAGE_BYTES) {
    const msg = pick(
      locale,
      `Ukuran file terlalu besar (${formatFileSize(file.size)}). Batas maksimum adalah 5 MB.`,
      `File is too large (${formatFileSize(file.size)}). Maximum allowed size is 5 MB.`,
    );
    errors.push(msg);
    fieldErrors.file = msg;
  }

  return { valid: errors.length === 0, errors, fieldErrors };
}

/** Validasi formulir proyek CMS Admin */
export function validateProjectInput(input: ProjectInput, locale: Locale = 'id'): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  const title = input.title.trim();
  const slug = (input.slug ?? '').trim();
  const category = input.category.trim();
  const summary = input.summary.trim();

  if (title.length < 3) {
    const msg = pick(locale, 'Judul proyek minimal 3 karakter.', 'Project title must be at least 3 characters.');
    errors.push(msg);
    fieldErrors.title = msg;
  }

  if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    const msg = pick(
      locale,
      'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (-).',
      'Slug may only contain lowercase letters, numbers, and hyphens (-).',
    );
    errors.push(msg);
    fieldErrors.slug = msg;
  }

  if (category.length < 2) {
    const msg = pick(locale, 'Kategori proyek wajib diisi.', 'Project category is required.');
    errors.push(msg);
    fieldErrors.category = msg;
  }

  if (summary.length < 15) {
    const msg = pick(
      locale,
      'Ringkasan proyek minimal 15 karakter agar informatif.',
      'Project summary must be at least 15 characters.',
    );
    errors.push(msg);
    fieldErrors.summary = msg;
  }

  if (!isValidUrlOrMediaPath(input.thumbnail_url)) {
    const msg = pick(
      locale,
      'URL thumbnail harus diawali https://, http://, atau /media/.',
      'Thumbnail URL must start with https://, http://, or /media/.',
    );
    errors.push(msg);
    fieldErrors.thumbnail_url = msg;
  }

  if (input.demo_url?.trim() && !isValidUrlOrMediaPath(input.demo_url)) {
    const msg = pick(
      locale,
      'URL Demo / Repository tidak valid (gunakan https://...).',
      'Demo / Repository URL is invalid (use https://...).',
    );
    errors.push(msg);
    fieldErrors.demo_url = msg;
  }

  return { valid: errors.length === 0, errors, fieldErrors };
}

/** Validasi formulir promo CMS Admin */
export function validatePromoInput(input: PromoInput, locale: Locale = 'id'): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  if (input.title.trim().length < 3) {
    const msg = pick(locale, 'Judul promo minimal 3 karakter.', 'Promo title must be at least 3 characters.');
    errors.push(msg);
    fieldErrors.title = msg;
  }

  if (input.description.trim().length < 10) {
    const msg = pick(
      locale,
      'Deskripsi promo minimal 10 karakter.',
      'Promo description must be at least 10 characters.',
    );
    errors.push(msg);
    fieldErrors.description = msg;
  }

  if (!isValidUrlOrMediaPath(input.banner_url)) {
    const msg = pick(
      locale,
      'URL banner harus diawali https://, http://, atau /media/.',
      'Banner URL must start with https://, http://, or /media/.',
    );
    errors.push(msg);
    fieldErrors.banner_url = msg;
  }

  if (input.cta_link?.trim() && !isValidUrlOrMediaPath(input.cta_link)) {
    const msg = pick(
      locale,
      'CTA Link tidak valid (gunakan https://...).',
      'CTA Link is invalid (use https://...).',
    );
    errors.push(msg);
    fieldErrors.cta_link = msg;
  }

  if (!input.start_date || !input.end_date) {
    const msg = pick(
      locale,
      'Tanggal mulai dan tanggal berakhir wajib diisi.',
      'Start date and end date are required.',
    );
    errors.push(msg);
    fieldErrors.dates = msg;
  } else if (input.end_date < input.start_date) {
    const msg = pick(
      locale,
      'Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.',
      'End date cannot be earlier than start date.',
    );
    errors.push(msg);
    fieldErrors.dates = msg;
  }

  return { valid: errors.length === 0, errors, fieldErrors };
}

/** Validasi formulir kontak publik */
export function validateContactInput(
  input: { name: string; contact: string; message: string },
  locale: Locale = 'id',
): ValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};

  const name = input.name.trim();
  const contact = input.contact.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    const msg = pick(locale, 'Nama minimal 2 karakter.', 'Name must be at least 2 characters.');
    errors.push(msg);
    fieldErrors.name = msg;
  }

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const isTelegram = /^@[a-zA-Z0-9_]{4,32}$/.test(contact);
  const isPhone = /^[+]?[0-9\s-]{8,16}$/.test(contact);

  if (contact.length < 3 || (!isEmail && !isTelegram && !isPhone)) {
    const msg = pick(
      locale,
      'Masukkan @username Telegram, nomor WhatsApp (min. 8 digit), atau email yang valid.',
      'Enter a valid @Telegram username, WhatsApp number (min. 8 digits), or email.',
    );
    errors.push(msg);
    fieldErrors.contact = msg;
  }

  if (message.length < 10) {
    const msg = pick(
      locale,
      'Ringkasan kebutuhan minimal 10 karakter agar tim kami dapat memahami proyek Anda.',
      'Project summary must be at least 10 characters.',
    );
    errors.push(msg);
    fieldErrors.message = msg;
  }

  return { valid: errors.length === 0, errors, fieldErrors };
}
