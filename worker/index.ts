export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  MEDIA?: R2Bucket;
  SITE_NAME?: string;
  TELEGRAM_URL?: string;
  PUBLIC_MEDIA_BASE_URL?: string;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  ALLOW_DEV_ADMIN?: string;
  TURNSTILE_SECRET_KEY?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

const VALID_STATUSES = new Set(['completed', 'in_progress', 'planned']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB (R2)
const MAX_D1_MEDIA_BYTES = 900 * 1024; // ~900 KB fallback limit in D1
const CANONICAL_ORIGIN = 'https://gendigital.my.id';
const STATIC_SITEMAP_PATHS = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/projects', priority: '0.9', changefreq: 'weekly' },
  { path: '/promos', priority: '0.8', changefreq: 'weekly' },
  { path: '/about', priority: '0.8', changefreq: 'monthly' },
  { path: '/terms', priority: '0.4', changefreq: 'yearly' },
  { path: '/privacy', priority: '0.4', changefreq: 'yearly' },
] as const;

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function isPublicPagePath(path: string): boolean {
  if (
    path.startsWith('/api/') ||
    path.startsWith('/media/') ||
    path.startsWith('/admin') ||
    path.startsWith('/assets/') ||
    path.startsWith('/brand/') ||
    path === '/sw.js' ||
    path === '/manifest.webmanifest'
  ) {
    return false;
  }
  return true;
}

function handleRobotsTxt(): Response {
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

async function handleSitemapXml(env: Env): Promise<Response> {
  const today = todayWibDate();
  const entries: string[] = STATIC_SITEMAP_PATHS.map(
    (item) =>
      `  <url>\n    <loc>${CANONICAL_ORIGIN}${item.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`,
  );

  try {
    const res = await env.DB.prepare(
      `SELECT slug, created_at FROM projects WHERE is_public = 1 ORDER BY ${PROJECT_ORDER_SQL}`,
    ).all<{ slug: string; created_at?: string }>();
    for (const row of res.results ?? []) {
      const slug = String(row.slug ?? '').trim();
      if (!slug) continue;
      const lastmod =
        typeof row.created_at === 'string' && row.created_at.length >= 10
          ? row.created_at.slice(0, 10)
          : today;
      entries.push(
        `  <url>\n    <loc>${CANONICAL_ORIGIN}/projects/${escapeXml(encodeURIComponent(slug))}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`,
      );
    }
  } catch {
    // Tetap sajikan halaman statis jika D1 sedang tidak tersedia
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

const PROJECT_ORDER_SQL = `
  CASE slug
    WHEN 'hpp-pricing-smart' THEN 1
    WHEN 'smart-inventory-management' THEN 2
    WHEN 'sistem-monitoring-toko' THEN 3
    WHEN 'comparative-ocr-analysis' THEN 4
    WHEN 'sipadu-pengaduan-masyarakat' THEN 5
    WHEN 'benan-island-resort-booking' THEN 6
    ELSE 99
  END ASC,
  id ASC
`;

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function jsonError(status: number, code: string, message: string): Response {
  return jsonResponse({ error: { code, message } }, status);
}

function todayWibDate(): string {
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
}

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s_-]+/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function sanitizeFilename(name: string): string {
  const clean = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9._-]+/g, '');
  return clean || 'upload.bin';
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToUint8Array(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function mapProjectRow(row: Record<string, unknown>) {
  let techStack: string[] = [];
  if (typeof row.tech_stack === 'string') {
    try {
      const parsed = JSON.parse(row.tech_stack);
      if (Array.isArray(parsed)) {
        techStack = parsed.map((v) => String(v));
      }
    } catch {
      techStack = [];
    }
  }
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    category: row.category,
    status: row.status,
    tech_stack: techStack,
    thumbnail_url: row.thumbnail_url ?? null,
    demo_url: row.demo_url ?? null,
    is_public: row.is_public === 0 ? 0 : 1,
    created_at: row.created_at,
  };
}

function requireAdmin(req: Request, env: Env): { ok: true; actor: string } | { ok: false; response: Response } {
  const cfEmail = req.headers.get('Cf-Access-Authenticated-User-Email')?.trim();
  if (cfEmail) {
    return { ok: true, actor: cfEmail };
  }

  const authHeader = req.headers.get('Authorization')?.trim();
  if (authHeader) {
    const expectedUser = env.ADMIN_USERNAME || 'Gendigital';
    const expectedPass = env.ADMIN_PASSWORD || 'logingendigital!';
    const expected = `Basic ${btoa(`${expectedUser}:${expectedPass}`)}`;
    if (authHeader === expected) {
      return { ok: true, actor: expectedUser };
    }
  }

  if (env.ALLOW_DEV_ADMIN?.toLowerCase() === 'true') {
    return { ok: true, actor: 'dev-local@gendigital.id' };
  }

  return {
    ok: false,
    response: jsonError(
      401,
      'UNAUTHORIZED',
      'Akses admin memerlukan login admin atau autentikasi Cloudflare Access.',
    ),
  };
}

async function handlePublicProjects(url: URL, env: Env): Promise<Response> {
  const status = url.searchParams.get('status')?.trim();
  const category = url.searchParams.get('category')?.trim();

  if (status && !VALID_STATUSES.has(status)) {
    return jsonError(400, 'INVALID_STATUS', 'Status proyek harus completed, in_progress, atau planned.');
  }

  const conditions: string[] = ['is_public = 1'];
  const binds: unknown[] = [];
  if (status) {
    conditions.push(`status = ?${binds.length + 1}`);
    binds.push(status);
  }
  if (category) {
    conditions.push(`LOWER(category) = LOWER(?${binds.length + 1})`);
    binds.push(category);
  }

  const where = `WHERE ${conditions.join(' AND ')}`;
  const sql = `
    SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, is_public, created_at
    FROM projects
    ${where}
    ORDER BY ${PROJECT_ORDER_SQL}
  `;

  const stmt = env.DB.prepare(sql);
  const res = binds.length > 0 ? await stmt.bind(...binds).all() : await stmt.all();
  return jsonResponse({ data: (res.results ?? []).map(mapProjectRow) });
}

async function handleProjectDetail(slug: string, env: Env): Promise<Response> {
  const row = await env.DB.prepare(
    'SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, is_public, created_at FROM projects WHERE slug = ?1 AND is_public = 1',
  )
    .bind(slug)
    .first();

  if (!row) {
    return jsonError(404, 'PROJECT_NOT_FOUND', 'Proyek tidak ditemukan.');
  }

  const roadmapsRes = await env.DB.prepare(
    'SELECT id, project_id, milestone_title, description, target_quarter, progress_percent, created_at FROM project_roadmaps WHERE project_id = ?1 ORDER BY target_quarter ASC, id ASC',
  )
    .bind(row.id)
    .all();

  return jsonResponse({
    data: {
      project: mapProjectRow(row),
      roadmaps: roadmapsRes.results ?? [],
    },
  });
}

async function handleContact(req: Request, env: Env): Promise<Response> {
  let body: {
    name?: string;
    contact?: string;
    service?: string;
    message?: string;
    turnstile_token?: string;
  };
  try {
    body = await req.json();
  } catch {
    return jsonError(400, 'INVALID_JSON', 'Payload kontak tidak valid.');
  }

  const name = (body.name ?? '').trim();
  const contact = (body.contact ?? '').trim();
  const service = (body.service ?? '').trim();
  const message = (body.message ?? '').trim();

  if (!name || !contact || !message) {
    return jsonError(400, 'VALIDATION_ERROR', 'Nama, kontak, dan pesan wajib diisi.');
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const token = (body.turnstile_token ?? '').trim();
    if (!token) {
      return jsonError(400, 'TURNSTILE_REQUIRED', 'Verifikasi anti-spam Turnstile wajib dilengkapi.');
    }
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: token,
      }),
    });
    const verifyJson = (await verifyRes.json().catch(() => ({}))) as { success?: boolean };
    if (!verifyJson.success) {
      return jsonError(403, 'TURNSTILE_FAILED', 'Verifikasi keamanan gagal. Silakan coba lagi.');
    }
  }

  const telegramBase = env.TELEGRAM_URL || 'https://t.me/gendigital_id';
  const lines = [
    'Halo Tim Gendigital.id,',
    `Nama: ${name}`,
    `Kontak: ${contact}`,
    service ? `Kebutuhan: ${service}` : null,
    `Pesan: ${message}`,
  ].filter(Boolean);
  const telegramRedirectUrl = `${telegramBase}?text=${encodeURIComponent(lines.join('\n'))}`;

  let deliveredToBot = false;
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    try {
      const botRes = await fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text: lines.join('\n'),
          }),
        },
      );
      deliveredToBot = botRes.ok;
    } catch {
      deliveredToBot = false;
    }
  }

  return jsonResponse({
    ok: true,
    telegram_url: telegramRedirectUrl,
    telegram_redirect_url: telegramRedirectUrl,
    delivered_to_bot: deliveredToBot,
    message: deliveredToBot
      ? 'Pesan Anda telah diteruskan ke tim Gendigital.id. Anda juga dapat melanjutkan chat langsung di Telegram.'
      : 'Ringkasan pesan telah disiapkan. Klik tombol Telegram untuk langsung mengirim ke tim Gendigital.id.',
  });
}

async function handleServeMedia(key: string, env: Env): Promise<Response> {
  if (!key) {
    return jsonError(404, 'MEDIA_NOT_FOUND', 'Media tidak ditemukan.');
  }

  if (env.MEDIA) {
    const obj = await env.MEDIA.get(key);
    if (!obj) {
      return jsonError(404, 'MEDIA_NOT_FOUND', 'Media tidak ditemukan.');
    }
    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    headers.set('ETag', obj.httpEtag);
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
    return new Response(obj.body, { headers });
  }

  const row = await env.DB.prepare(
    'SELECT content_type, data_base64 FROM media_assets WHERE key = ?1',
  )
    .bind(key)
    .first<{ content_type: string; data_base64: string }>();

  if (!row) {
    return jsonError(404, 'MEDIA_NOT_FOUND', 'Media tidak ditemukan.');
  }

  const bytes = base64ToUint8Array(row.data_base64);
  return new Response(bytes, {
    headers: {
      'Content-Type': row.content_type,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

async function handleAdminRoutes(req: Request, url: URL, env: Env): Promise<Response> {
  const auth = requireAdmin(req, env);
  if (!auth.ok) return auth.response;

  const path = url.pathname;
  const method = req.method.toUpperCase();

  // GET /api/admin/dashboard
  if (path === '/api/admin/dashboard' && method === 'GET') {
    const today = todayWibDate();
    const [completed, inProgress, planned, activePromos, recentProjects, recentRoadmaps] =
      await Promise.all([
        env.DB.prepare("SELECT COUNT(*) AS total FROM projects WHERE status = 'completed'").first<{ total: number }>(),
        env.DB.prepare("SELECT COUNT(*) AS total FROM projects WHERE status = 'in_progress'").first<{ total: number }>(),
        env.DB.prepare("SELECT COUNT(*) AS total FROM projects WHERE status = 'planned'").first<{ total: number }>(),
        env.DB.prepare(
          'SELECT COUNT(*) AS total FROM promos WHERE is_active = 1 AND start_date <= ?1 AND end_date >= ?1',
        )
          .bind(today)
          .first<{ total: number }>(),
        env.DB.prepare(
          `SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, is_public, created_at
           FROM projects ORDER BY ${PROJECT_ORDER_SQL} LIMIT 5`,
        ).all(),
        env.DB.prepare(
          `SELECT r.id, r.project_id, p.title AS project_title, p.slug AS project_slug, p.status AS project_status,
                  r.milestone_title, r.description, r.target_quarter, r.progress_percent, r.created_at
           FROM project_roadmaps r
           INNER JOIN projects p ON p.id = r.project_id
           ORDER BY r.id DESC LIMIT 5`,
        ).all(),
      ]);

    return jsonResponse({
      data: {
        stats: {
          completed_projects: completed?.total ?? 0,
          in_progress_projects: inProgress?.total ?? 0,
          planned_projects: planned?.total ?? 0,
          active_promos: activePromos?.total ?? 0,
        },
        recent_projects: (recentProjects.results ?? []).map(mapProjectRow),
        recent_roadmaps: recentRoadmaps.results ?? [],
      },
    });
  }

  // PROMOS CRUD
  if (path === '/api/admin/promos' && method === 'GET') {
    const res = await env.DB.prepare(
      'SELECT id, title, description, banner_url, cta_link, start_date, end_date, is_active, created_at FROM promos ORDER BY id DESC',
    ).all();
    return jsonResponse({ data: res.results ?? [] });
  }

  if (path === '/api/admin/promos' && method === 'POST') {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body?.title || !body?.description || !body?.start_date || !body?.end_date) {
      return jsonError(400, 'VALIDATION_ERROR', 'Judul, deskripsi, tanggal mulai, dan tanggal akhir wajib diisi.');
    }
    if (String(body.end_date).trim() < String(body.start_date).trim()) {
      return jsonError(400, 'VALIDATION_ERROR', 'Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.');
    }
    const res = await env.DB.prepare(
      `INSERT INTO promos (title, description, banner_url, cta_link, start_date, end_date, is_active)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
       RETURNING id, title, description, banner_url, cta_link, start_date, end_date, is_active, created_at`,
    )
      .bind(
        String(body.title).trim(),
        String(body.description).trim(),
        body.banner_url ? String(body.banner_url).trim() : null,
        body.cta_link ? String(body.cta_link).trim() : null,
        String(body.start_date).trim(),
        String(body.end_date).trim(),
        Number(body.is_active ?? 1) ? 1 : 0,
      )
      .first();
    return jsonResponse({ data: res }, 201);
  }

  const promoIdMatch = path.match(/^\/api\/admin\/promos\/(\d+)$/);
  if (promoIdMatch) {
    const id = Number(promoIdMatch[1]);
    if (method === 'PUT') {
      const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
      if (!body?.title || !body?.description || !body?.start_date || !body?.end_date) {
        return jsonError(400, 'VALIDATION_ERROR', 'Data promo tidak lengkap.');
      }
      if (String(body.end_date).trim() < String(body.start_date).trim()) {
        return jsonError(400, 'VALIDATION_ERROR', 'Tanggal berakhir tidak boleh lebih awal dari tanggal mulai.');
      }
      const res = await env.DB.prepare(
        `UPDATE promos
         SET title = ?1, description = ?2, banner_url = ?3, cta_link = ?4, start_date = ?5, end_date = ?6, is_active = ?7
         WHERE id = ?8
         RETURNING id, title, description, banner_url, cta_link, start_date, end_date, is_active, created_at`,
      )
        .bind(
          String(body.title).trim(),
          String(body.description).trim(),
          body.banner_url ? String(body.banner_url).trim() : null,
          body.cta_link ? String(body.cta_link).trim() : null,
          String(body.start_date).trim(),
          String(body.end_date).trim(),
          Number(body.is_active ?? 1) ? 1 : 0,
          id,
        )
        .first();
      if (!res) return jsonError(404, 'PROMO_NOT_FOUND', 'Promo tidak ditemukan.');
      return jsonResponse({ data: res });
    }
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM promos WHERE id = ?1').bind(id).run();
      return jsonResponse({ ok: true });
    }
  }

  // PROJECTS CRUD
  if (path === '/api/admin/projects' && method === 'GET') {
    const res = await env.DB.prepare(
      `SELECT id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, is_public, created_at
       FROM projects ORDER BY ${PROJECT_ORDER_SQL}`,
    ).all();
    return jsonResponse({ data: (res.results ?? []).map(mapProjectRow) });
  }

  if (path === '/api/admin/projects' && method === 'POST') {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const title = String(body?.title ?? '').trim();
    const summary = String(body?.summary ?? '').trim();
    const category = String(body?.category ?? '').trim();
    const status = String(body?.status ?? 'planned').trim();
    if (!title || !summary || !category || !VALID_STATUSES.has(status)) {
      return jsonError(400, 'VALIDATION_ERROR', 'Data proyek tidak lengkap atau status tidak valid.');
    }
    const slug = slugify(String(body?.slug ?? '') || title);
    const techStack = Array.isArray(body?.tech_stack)
      ? JSON.stringify(body.tech_stack.map((t) => String(t).trim()).filter(Boolean))
      : '[]';
    const isPublic = body?.is_public === 0 || body?.is_public === false ? 0 : 1;

    try {
      const res = await env.DB.prepare(
        `INSERT INTO projects (slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, is_public)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
         RETURNING id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, is_public, created_at`,
      )
        .bind(
          slug,
          title,
          summary,
          category,
          status,
          techStack,
          body?.thumbnail_url ? String(body.thumbnail_url).trim() : null,
          body?.demo_url ? String(body.demo_url).trim() : null,
          isPublic,
        )
        .first();
      return jsonResponse({ data: res ? mapProjectRow(res) : null }, 201);
    } catch {
      return jsonError(409, 'SLUG_CONFLICT', 'Slug proyek sudah digunakan.');
    }
  }

  const projectIdMatch = path.match(/^\/api\/admin\/projects\/(\d+)$/);
  if (projectIdMatch) {
    const id = Number(projectIdMatch[1]);
    if (method === 'PUT') {
      const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
      const title = String(body?.title ?? '').trim();
      const summary = String(body?.summary ?? '').trim();
      const category = String(body?.category ?? '').trim();
      const status = String(body?.status ?? 'planned').trim();
      if (!title || !summary || !category || !VALID_STATUSES.has(status)) {
        return jsonError(400, 'VALIDATION_ERROR', 'Data proyek tidak lengkap atau status tidak valid.');
      }
      const slug = slugify(String(body?.slug ?? '') || title);
      const techStack = Array.isArray(body?.tech_stack)
        ? JSON.stringify(body.tech_stack.map((t) => String(t).trim()).filter(Boolean))
        : '[]';
      const isPublic = body?.is_public === 0 || body?.is_public === false ? 0 : 1;

      const res = await env.DB.prepare(
        `UPDATE projects
         SET slug = ?1, title = ?2, summary = ?3, category = ?4, status = ?5, tech_stack = ?6, thumbnail_url = ?7, demo_url = ?8, is_public = ?9
         WHERE id = ?10
         RETURNING id, slug, title, summary, category, status, tech_stack, thumbnail_url, demo_url, is_public, created_at`,
      )
        .bind(
          slug,
          title,
          summary,
          category,
          status,
          techStack,
          body?.thumbnail_url ? String(body.thumbnail_url).trim() : null,
          body?.demo_url ? String(body.demo_url).trim() : null,
          isPublic,
          id,
        )
        .first();
      if (!res) return jsonError(404, 'PROJECT_NOT_FOUND', 'Proyek tidak ditemukan.');
      return jsonResponse({ data: mapProjectRow(res) });
    }
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM projects WHERE id = ?1').bind(id).run();
      return jsonResponse({ ok: true });
    }
  }

  // MEDIA LIST / UPLOAD / DELETE
  if (path === '/api/admin/media' && method === 'GET') {
    const base = env.PUBLIC_MEDIA_BASE_URL || '/media';
    if (env.MEDIA) {
      const listed = await env.MEDIA.list({ limit: 100 });
      const items = listed.objects.map((o) => ({
        key: o.key,
        url: `${base}/${o.key}`,
        size: o.size,
        content_type: o.httpMetadata?.contentType ?? 'application/octet-stream',
        uploaded_at: o.uploaded.toISOString(),
      }));
      return jsonResponse({ data: items });
    }

    const res = await env.DB.prepare(
      'SELECT key, content_type, size, uploaded_at FROM media_assets ORDER BY uploaded_at DESC LIMIT 100',
    ).all();
    const items = (res.results ?? []).map((row) => ({
      key: String(row.key),
      url: `${base}/${String(row.key)}`,
      size: Number(row.size),
      content_type: String(row.content_type),
      uploaded_at: String(row.uploaded_at),
    }));
    return jsonResponse({ data: items });
  }

  if (path === '/api/admin/upload' && method === 'POST') {
    const form = await req.formData().catch(() => null);
    const file = form?.get('file');
    if (!file || !(file instanceof File)) {
      return jsonError(400, 'FILE_REQUIRED', 'File gambar wajib disertakan.');
    }

    const allowed = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif']);
    if (!allowed.has(file.type)) {
      return jsonError(400, 'INVALID_MEDIA_TYPE', 'Hanya file gambar PNG, JPG, WEBP, GIF, atau AVIF yang didukung.');
    }

    const maxAllowed = env.MEDIA ? MAX_UPLOAD_BYTES : MAX_D1_MEDIA_BYTES;
    if (file.size > maxAllowed) {
      return jsonError(
        400,
        'FILE_TOO_LARGE',
        env.MEDIA
          ? 'Ukuran file melebihi batas maksimum 5 MB.'
          : 'Ukuran file melebihi batas sementara 900 KB (aktifkan R2 untuk batas 5 MB).',
      );
    }

    const buf = await file.arrayBuffer();
    const safeName = sanitizeFilename(file.name);
    const key = `uploads/${Date.now()}-${safeName}`;
    const base = env.PUBLIC_MEDIA_BASE_URL || '/media';

    if (env.MEDIA) {
      await env.MEDIA.put(key, buf, {
        httpMetadata: { contentType: file.type },
      });
    } else {
      await env.DB.prepare(
        'INSERT INTO media_assets (key, content_type, size, data_base64) VALUES (?1, ?2, ?3, ?4)',
      )
        .bind(key, file.type, file.size, arrayBufferToBase64(buf))
        .run();
    }

    return jsonResponse({ data: { key, url: `${base}/${key}` } }, 201);
  }

  if (path.startsWith('/api/admin/media/') && method === 'DELETE') {
    const key = decodeURIComponent(path.slice('/api/admin/media/'.length));
    if (env.MEDIA) {
      await env.MEDIA.delete(key);
    } else {
      await env.DB.prepare('DELETE FROM media_assets WHERE key = ?1').bind(key).run();
    }
    return jsonResponse({ ok: true });
  }

  return jsonError(404, 'NOT_FOUND', 'Endpoint admin tidak ditemukan.');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();
    const host = url.hostname.toLowerCase();
    const isWorkersDev = host.endsWith('.workers.dev');
    const isWwwCanonical = host === 'www.gendigital.my.id';

    // Cegah duplikasi indeks dari host *.workers.dev & www.gendigital.my.id untuk halaman publik
    if ((isWorkersDev || isWwwCanonical) && (method === 'GET' || method === 'HEAD') && isPublicPagePath(path)) {
      const target = `${CANONICAL_ORIGIN}${path}${url.search}`;
      return new Response(null, {
        status: 301,
        headers: {
          Location: target,
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    if (path === '/robots.txt' && (method === 'GET' || method === 'HEAD')) {
      return handleRobotsTxt();
    }

    if (path === '/sitemap.xml' && (method === 'GET' || method === 'HEAD')) {
      return handleSitemapXml(env);
    }

    if (path === '/api/health' && method === 'GET') {
      return jsonResponse({
        ok: true,
        service: env.SITE_NAME || 'Gendigital.id',
        date_wib: todayWibDate(),
        storage: env.MEDIA ? 'r2' : 'd1-fallback',
      });
    }

    if (path === '/api/promos' && method === 'GET') {
      const today = todayWibDate();
      const res = await env.DB.prepare(
        `SELECT id, title, description, banner_url, cta_link, start_date, end_date, is_active, created_at
         FROM promos
         WHERE is_active = 1 AND start_date <= ?1 AND end_date >= ?1
         ORDER BY id DESC`,
      )
        .bind(today)
        .all();
      return jsonResponse({ data: res.results ?? [] });
    }

    if (path === '/api/projects' && method === 'GET') {
      return handlePublicProjects(url, env);
    }

    if (path.startsWith('/api/projects/') && method === 'GET') {
      const slug = decodeURIComponent(path.slice('/api/projects/'.length));
      return handleProjectDetail(slug, env);
    }

    if (path === '/api/roadmaps' && method === 'GET') {
      const res = await env.DB.prepare(
        `SELECT r.id, r.project_id, p.title AS project_title, p.slug AS project_slug, p.status AS project_status,
                r.milestone_title, r.description, r.target_quarter, r.progress_percent, r.created_at
         FROM project_roadmaps r
         INNER JOIN projects p ON p.id = r.project_id
         ORDER BY r.target_quarter ASC, r.id ASC`,
      ).all();
      return jsonResponse({ data: res.results ?? [] });
    }

    if (path === '/api/contact' && method === 'POST') {
      return handleContact(request, env);
    }

    if (path.startsWith('/media/') && method === 'GET') {
      const key = decodeURIComponent(path.slice('/media/'.length));
      return handleServeMedia(key, env);
    }

    if (path.startsWith('/api/admin/')) {
      return handleAdminRoutes(request, url, env);
    }

    const assetRes = await env.ASSETS.fetch(request);
    if (isWorkersDev || path.startsWith('/admin')) {
      const headers = new Headers(assetRes.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers,
      });
    }
    return assetRes;
  },
};
