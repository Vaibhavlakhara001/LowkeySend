/**
 * LowkeySend Cloudflare Worker
 * Handles:
 *  - All /api/* endpoints backed by Cloudflare D1 (env.DB)
 *  - Security headers + X-Robots-Tag: noindex on /admin
 *  - Static asset serving from website/dist/ via env.ASSETS
 *
 * Secrets (NEVER hardcoded here — set via `npx wrangler secret put <NAME>`):
 *  - env.ADMIN_TOKEN          (required, 16+ chars)
 *  - env.AUDIT_SALT           (optional salt for hashing admin IP in audit logs)
 *  - env.TURNSTILE_SECRET_KEY (optional Cloudflare Turnstile verification secret)
 */

const MIN_TOKEN_LENGTH = 16;
const FAILED_WINDOW_MINUTES = 15;
const MAX_FAILED_ATTEMPTS = 10;

const BASE_SECURITY_HEADERS = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
};

const API_CSP = "default-src 'none'; frame-ancestors 'none'";

// ---------- Helpers ----------

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Security-Policy': API_CSP,
      ...BASE_SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function withCorsHeaders(response, request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return response;

  const requestOrigin = new URL(request.url).origin;
  const allowList = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (origin === requestOrigin || allowList.includes(origin)) {
    const headers = new Headers(response.headers);
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token');
    headers.set('Access-Control-Max-Age', '600');
    headers.set('Vary', 'Origin');
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return jsonResponse({ error: 'Origin not allowed.' }, 403);
}

function sanitizeText(value, { multiline = false } = {}) {
  if (typeof value !== 'string') return '';
  let out = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (multiline) {
    out = out.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  } else {
    out = out.replace(/[\u0000-\u001F\u007F]/g, ' ');
  }
  return out.trim();
}

function isSafeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  if (value.startsWith('/downloads/') && !value.includes('..')) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parsePositiveId(raw) {
  if (!/^\d+$/.test(String(raw || ''))) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

async function readJsonBody(request, maxBytes = 65536) {
  const lenHeader = Number(request.headers.get('content-length') || 0);
  if (lenHeader > maxBytes) {
    return { error: 'Request payload is too large.', status: 413 };
  }
  try {
    const text = await request.text();
    if (text.length > maxBytes) {
      return { error: 'Request payload is too large.', status: 413 };
    }
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { error: 'JSON object body required.', status: 400 };
    }
    return { data };
  } catch {
    return { error: 'Malformed JSON body.', status: 400 };
  }
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Bytes(text) {
  const bytes = new TextEncoder().encode(text);
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

async function timingSafeTokenEqual(a, b) {
  const digestA = await sha256Bytes(a);
  const digestB = await sha256Bytes(b);
  if (typeof crypto.subtle.timingSafeEqual === 'function') {
    return crypto.subtle.timingSafeEqual(digestA, digestB);
  }
  let diff = 0;
  for (let i = 0; i < digestA.length; i += 1) {
    diff |= digestA[i] ^ digestB[i];
  }
  return diff === 0;
}

async function hashClientIp(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const salt = (env.AUDIT_SALT || env.ADMIN_TOKEN || 'lowkeysend-audit').slice(0, 32);
  const full = await sha256Hex(`${salt}:${ip}`);
  return full.slice(0, 16);
}

async function logAudit(env, ipHash, action, targetType, targetId = null, details = null) {
  try {
    await env.DB.prepare(
      `INSERT INTO admin_audit_logs (action, target_type, target_id, details_json, ip_hash)
       VALUES (?, ?, ?, ?, ?)`
    )
      .bind(
        String(action).slice(0, 64),
        String(targetType).slice(0, 32),
        targetId != null ? Number(targetId) : null,
        details ? JSON.stringify(details).slice(0, 500) : null,
        ipHash
      )
      .run();
  } catch {
    // Non-fatal logging guard
  }
}

function formatRelease(row) {
  if (!row) return null;
  let changelog = [];
  try {
    const parsed = JSON.parse(row.changelog_json);
    if (Array.isArray(parsed)) changelog = parsed.filter((s) => typeof s === 'string');
  } catch {
    changelog = [];
  }
  return {
    id: row.id,
    app: row.app_name,
    packageId: row.package_id,
    version: row.version,
    versionCode: row.version_code,
    minAndroid: row.min_android,
    abi: row.abi,
    apkUrl: row.apk_url,
    mirrorUrl: row.mirror_url || null,
    apkFilename: row.apk_filename,
    sizeBytes: row.size_bytes,
    sha256: row.sha256,
    releasedAt: row.released_at,
    mandatory: Boolean(row.mandatory),
    isLatest: Boolean(row.is_latest),
    changelog,
    createdAt: row.created_at,
  };
}

function formatReview(row) {
  return {
    id: row.id,
    author: row.author,
    category: row.category,
    rating: row.rating,
    deviceModel: row.device_model || null,
    appVersion: row.app_version,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

async function verifyTurnstile(body, request, env) {
  const secret = (env.TURNSTILE_SECRET_KEY || '').trim();
  if (!secret) return { ok: true };

  const token = typeof body?.captchaToken === 'string' ? body.captchaToken.trim() : '';
  if (!token) {
    return { ok: false, status: 400, error: 'Please complete the CAPTCHA verification.' };
  }

  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token);
    const ip = request.headers.get('CF-Connecting-IP');
    if (ip) form.set('remoteip', ip);

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
    });
    if (!res.ok) {
      return { ok: false, status: 502, error: 'CAPTCHA verification unavailable. Please retry.' };
    }
    const result = await res.json();
    if (!result?.success) {
      return { ok: false, status: 403, error: 'CAPTCHA check failed. Please try again.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, status: 502, error: 'Could not verify CAPTCHA right now.' };
  }
}

async function authenticateAdmin(request, env) {
  const configured = (env.ADMIN_TOKEN || '').trim();
  if (configured.length < MIN_TOKEN_LENGTH) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'Admin API is disabled until ADMIN_TOKEN (16+ chars) is set via wrangler secret put.' },
        503
      ),
    };
  }

  const ipHash = await hashClientIp(request, env);
  const recentFails = await env.DB.prepare(
    `SELECT COUNT(*) AS count FROM admin_audit_logs
     WHERE action = 'admin.auth_failed'
       AND ip_hash = ?
       AND created_at >= datetime('now', ?)`
  )
    .bind(ipHash, `-${FAILED_WINDOW_MINUTES} minutes`)
    .first();

  if (Number(recentFails?.count || 0) >= MAX_FAILED_ATTEMPTS) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'Too many failed authentication attempts. Please wait 15 minutes.' },
        429,
        { 'Retry-After': '900' }
      ),
    };
  }

  const authHeader = request.headers.get('Authorization') || '';
  const provided = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : (request.headers.get('X-Admin-Token') || '').trim();

  if (!provided) {
    return { ok: false, response: jsonResponse({ error: 'Authentication required.' }, 401) };
  }

  const match = await timingSafeTokenEqual(configured, provided);
  if (!match) {
    await logAudit(env, ipHash, 'admin.auth_failed', 'auth', null);
    return { ok: false, response: jsonResponse({ error: 'Invalid admin token.' }, 401) };
  }

  return { ok: true, ipHash };
}

async function getLatestReleaseRow(env) {
  return (
    (await env.DB.prepare('SELECT * FROM releases WHERE is_latest = 1 ORDER BY version_code DESC LIMIT 1').first()) ||
    (await env.DB.prepare('SELECT * FROM releases ORDER BY version_code DESC LIMIT 1').first())
  );
}

// ---------- API Router ----------

async function handleApi(request, url, env, ctx) {
  const { pathname, searchParams } = url;
  const method = request.method.toUpperCase();

  // CORS preflight
  if (method === 'OPTIONS') {
    return withCorsHeaders(new Response(null, { status: 204 }), request, env);
  }

  // Validate browser Origin before running handlers
  const origin = request.headers.get('Origin');
  if (origin) {
    const allowList = (env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (origin !== url.origin && !allowList.includes(origin)) {
      return jsonResponse({ error: 'Origin not allowed.' }, 403);
    }
  }

  const send = (res) => withCorsHeaders(res, request, env);

  // Health
  if (method === 'GET' && pathname === '/api/health') {
    return send(jsonResponse({ ok: true }));
  }

  // Latest update manifest
  if (method === 'GET' && pathname === '/api/version') {
    const row = await getLatestReleaseRow(env);
    if (!row) return send(jsonResponse({ error: 'No release available yet.' }, 404));
    return send(jsonResponse(formatRelease(row), 200, { 'Cache-Control': 'public, max-age=60' }));
  }

  // Full release history
  if (method === 'GET' && pathname === '/api/releases') {
    const { results } = await env.DB.prepare('SELECT * FROM releases ORDER BY version_code DESC').all();
    return send(
      jsonResponse(
        { releases: (results || []).map(formatRelease) },
        200,
        { 'Cache-Control': 'public, max-age=60' }
      )
    );
  }

  // Direct APK download endpoint (tracks anonymous count asynchronously)
  if (method === 'GET' && pathname === '/api/download/latest') {
    const row = await getLatestReleaseRow(env);
    if (!row) return send(jsonResponse({ error: 'No release available for download.' }, 404));
    const release = formatRelease(row);
    const useMirror = searchParams.get('source') === 'mirror';
    const targetUrl = useMirror && release.mirrorUrl ? release.mirrorUrl : release.apkUrl;
    const source = useMirror && release.mirrorUrl ? 'mirror' : 'primary';

    ctx.waitUntil(
      env.DB.prepare('INSERT INTO download_events (release_version, source) VALUES (?, ?)')
        .bind(release.version, source)
        .run()
        .catch(() => {})
    );

    if (targetUrl.startsWith('https://') || targetUrl.startsWith('http://')) {
      return Response.redirect(targetUrl, 302);
    }

    if (targetUrl.startsWith('/downloads/') && env.ASSETS) {
      const assetReq = new Request(new URL(targetUrl, url.origin).toString(), { method: 'GET' });
      const assetRes = await env.ASSETS.fetch(assetReq);
      if (assetRes.ok) {
        const safeName = release.apkFilename.replace(/[^a-zA-Z0-9._-]/g, '_');
        const headers = new Headers(assetRes.headers);
        headers.set('Content-Type', 'application/vnd.android.package-archive');
        headers.set('Content-Disposition', `attachment; filename="${safeName}"`);
        headers.set('X-Content-Type-Options', 'nosniff');
        return new Response(assetRes.body, { status: 200, headers });
      }
    }

    return send(jsonResponse({ error: 'APK file not found.' }, 404));
  }

  // Track download click
  if (method === 'POST' && pathname === '/api/downloads/track') {
    const parsed = await readJsonBody(request, 2048);
    if (parsed.error) return send(jsonResponse({ error: parsed.error }, parsed.status));
    const version = sanitizeText(String(parsed.data.version || '')).slice(0, 32);
    const source = parsed.data.source === 'mirror' ? 'mirror' : 'primary';
    if (!version) return send(jsonResponse({ error: 'Invalid version.' }, 400));
    await env.DB.prepare('INSERT INTO download_events (release_version, source) VALUES (?, ?)')
      .bind(version, source)
      .run();
    return send(jsonResponse({ ok: true }, 201));
  }

  // Public reviews (visible ONLY)
  if (method === 'GET' && pathname === '/api/reviews') {
    const cat = searchParams.get('category') || 'all';
    const valid = ['review', 'feature', 'bug'];
    const { results } = valid.includes(cat)
      ? await env.DB.prepare(
          "SELECT * FROM reviews WHERE status = 'visible' AND category = ? ORDER BY id DESC LIMIT 100"
        )
          .bind(cat)
          .all()
      : await env.DB.prepare("SELECT * FROM reviews WHERE status = 'visible' ORDER BY id DESC LIMIT 100").all();

    const summary = await env.DB.prepare(
      `SELECT
        COUNT(*) AS totalVisible,
        SUM(CASE WHEN category = 'review' THEN 1 ELSE 0 END) AS reviewCount,
        SUM(CASE WHEN category = 'feature' THEN 1 ELSE 0 END) AS featureCount,
        SUM(CASE WHEN category = 'bug' THEN 1 ELSE 0 END) AS bugCount,
        AVG(CASE WHEN category = 'review' AND rating IS NOT NULL THEN rating END) AS avgRating
       FROM reviews
       WHERE status = 'visible'`
    ).first();

    return send(
      jsonResponse({
        reviews: (results || []).map(formatReview),
        summary: {
          totalVisible: Number(summary?.totalVisible || 0),
          reviewCount: Number(summary?.reviewCount || 0),
          featureCount: Number(summary?.featureCount || 0),
          bugCount: Number(summary?.bugCount || 0),
          avgRating: summary?.avgRating != null ? Number(Number(summary.avgRating).toFixed(1)) : null,
        },
      })
    );
  }

  // Create review (direct post — forced visible)
  if (method === 'POST' && pathname === '/api/reviews') {
    const parsed = await readJsonBody(request, 16384);
    if (parsed.error) return send(jsonResponse({ error: parsed.error }, parsed.status));
    const body = parsed.data;

    if (body.website) return send(jsonResponse({ ok: true }, 201)); // honeypot

    const captcha = await verifyTurnstile(body, request, env);
    if (!captcha.ok) return send(jsonResponse({ error: captcha.error }, captcha.status));

    const author = sanitizeText(String(body.author || ''));
    const category = ['review', 'feature', 'bug'].includes(body.category) ? body.category : 'review';
    const rawRating = body.rating != null ? Number(body.rating) : 5;
    const rating =
      category === 'review' && Number.isInteger(rawRating) && rawRating >= 1 && rawRating <= 5
        ? rawRating
        : null;
    const deviceModel = sanitizeText(String(body.deviceModel || '')).slice(0, 60) || null;
    const appVersion = /^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/.test(String(body.appVersion || ''))
      ? String(body.appVersion)
      : '1.0.0';
    const message = sanitizeText(String(body.message || ''), { multiline: true });

    if (author.length < 2 || author.length > 60) {
      return send(jsonResponse({ error: 'Please enter your name (2–60 characters).' }, 400));
    }
    if (message.length < 8 || message.length > 1000) {
      return send(jsonResponse({ error: 'Please write between 8 and 1000 characters.' }, 400));
    }

    const res = await env.DB.prepare(
      `INSERT INTO reviews (author, category, rating, device_model, app_version, message, status)
       VALUES (?, ?, ?, ?, ?, ?, 'visible')`
    )
      .bind(author, category, rating, deviceModel, appVersion, message)
      .run();

    const created = await env.DB.prepare('SELECT * FROM reviews WHERE id = ?')
      .bind(res.meta.last_row_id)
      .first();
    return send(jsonResponse({ review: formatReview(created) }, 201));
  }

  // Contact form
  if (method === 'POST' && pathname === '/api/contact') {
    const parsed = await readJsonBody(request, 16384);
    if (parsed.error) return send(jsonResponse({ error: parsed.error }, parsed.status));
    const body = parsed.data;

    if (body.website) return send(jsonResponse({ ok: true }, 201)); // honeypot

    const captcha = await verifyTurnstile(body, request, env);
    if (!captcha.ok) return send(jsonResponse({ error: captcha.error }, captcha.status));

    const name = sanitizeText(String(body.name || ''));
    const email = sanitizeText(String(body.email || '')).toLowerCase();
    const subject = sanitizeText(String(body.subject || ''));
    const message = sanitizeText(String(body.message || ''), { multiline: true });

    if (name.length < 2 || name.length > 80) {
      return send(jsonResponse({ error: 'Please enter your name.' }, 400));
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      return send(jsonResponse({ error: 'Please enter a valid email address.' }, 400));
    }
    if (subject.length < 3 || subject.length > 120) {
      return send(jsonResponse({ error: 'Please add a short subject.' }, 400));
    }
    if (message.length < 10 || message.length > 2000) {
      return send(jsonResponse({ error: 'Please enter at least 10 characters.' }, 400));
    }

    const res = await env.DB.prepare(
      'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)'
    )
      .bind(name, email, subject, message)
      .run();

    return send(jsonResponse({ ok: true, id: Number(res.meta.last_row_id) }, 201));
  }

  // ---------- Protected Admin Routes ----------
  if (pathname.startsWith('/api/admin/')) {
    const auth = await authenticateAdmin(request, env);
    if (!auth.ok) return send(auth.response);
    const noStore = { 'Cache-Control': 'no-store' };

    if (method === 'GET' && pathname === '/api/admin/overview') {
      const downloads = await env.DB.prepare('SELECT COUNT(*) AS count FROM download_events').first();
      const reviews = await env.DB.prepare(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'visible' THEN 1 ELSE 0 END) AS visible,
          SUM(CASE WHEN status = 'hidden' THEN 1 ELSE 0 END) AS hidden,
          AVG(CASE WHEN category = 'review' AND status = 'visible' AND rating IS NOT NULL THEN rating END) AS avgRating
         FROM reviews`
      ).first();
      const messages = await env.DB.prepare(
        "SELECT COUNT(*) AS openCount FROM contact_messages WHERE status = 'open'"
      ).first();
      const latest = await env.DB.prepare(
        'SELECT version FROM releases WHERE is_latest = 1 ORDER BY version_code DESC LIMIT 1'
      ).first();

      return send(
        jsonResponse(
          {
            totalDownloads: Number(downloads?.count || 0),
            totalReviews: Number(reviews?.total || 0),
            visibleReviews: Number(reviews?.visible || 0),
            hiddenReviews: Number(reviews?.hidden || 0),
            avgRating: reviews?.avgRating != null ? Number(Number(reviews.avgRating).toFixed(1)) : null,
            openMessages: Number(messages?.openCount || 0),
            latestVersion: latest?.version || '1.0.0',
          },
          200,
          noStore
        )
      );
    }

    if (method === 'GET' && pathname === '/api/admin/audit-logs') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM admin_audit_logs ORDER BY id DESC LIMIT 100'
      ).all();
      return send(
        jsonResponse(
          {
            logs: (results || []).map((row) => ({
              id: row.id,
              action: row.action,
              targetType: row.target_type,
              targetId: row.target_id,
              details: row.details_json ? JSON.parse(row.details_json) : null,
              ipHash: row.ip_hash,
              createdAt: row.created_at,
            })),
          },
          200,
          noStore
        )
      );
    }

    if (method === 'GET' && pathname === '/api/admin/reviews') {
      const status = searchParams.get('status') || 'all';
      const { results } =
        status === 'visible' || status === 'hidden'
          ? await env.DB.prepare('SELECT * FROM reviews WHERE status = ? ORDER BY id DESC LIMIT 300')
              .bind(status)
              .all()
          : await env.DB.prepare('SELECT * FROM reviews ORDER BY id DESC LIMIT 300').all();
      return send(jsonResponse({ reviews: (results || []).map(formatReview) }, 200, noStore));
    }

    const revStatusMatch = pathname.match(/^\/api\/admin\/reviews\/(\d+)\/status$/);
    if (method === 'PATCH' && revStatusMatch) {
      const id = parsePositiveId(revStatusMatch[1]);
      if (!id) return send(jsonResponse({ error: 'Invalid review ID.' }, 400));
      const parsed = await readJsonBody(request, 2048);
      if (parsed.error) return send(jsonResponse({ error: parsed.error }, parsed.status));
      const status = parsed.data.status;
      if (status !== 'visible' && status !== 'hidden') {
        return send(jsonResponse({ error: 'Status must be visible or hidden.' }, 400));
      }
      const res = await env.DB.prepare('UPDATE reviews SET status = ? WHERE id = ?').bind(status, id).run();
      if (!res.meta.changes) return send(jsonResponse({ error: 'Review not found.' }, 404));
      await logAudit(env, auth.ipHash, status === 'hidden' ? 'review.hide' : 'review.unhide', 'review', id);
      return send(jsonResponse({ ok: true, id, status }, 200, noStore));
    }

    const revDeleteMatch = pathname.match(/^\/api\/admin\/reviews\/(\d+)$/);
    if (method === 'DELETE' && revDeleteMatch) {
      const id = parsePositiveId(revDeleteMatch[1]);
      if (!id) return send(jsonResponse({ error: 'Invalid review ID.' }, 400));
      const res = await env.DB.prepare('DELETE FROM reviews WHERE id = ?').bind(id).run();
      if (!res.meta.changes) return send(jsonResponse({ error: 'Review not found.' }, 404));
      await logAudit(env, auth.ipHash, 'review.delete', 'review', id);
      return send(jsonResponse({ ok: true, id }, 200, noStore));
    }

    if (method === 'GET' && pathname === '/api/admin/releases') {
      const { results } = await env.DB.prepare('SELECT * FROM releases ORDER BY version_code DESC').all();
      return send(jsonResponse({ releases: (results || []).map(formatRelease) }, 200, noStore));
    }

    if (method === 'POST' && pathname === '/api/admin/releases') {
      const parsed = await readJsonBody(request, 16384);
      if (parsed.error) return send(jsonResponse({ error: parsed.error }, parsed.status));
      const d = parsed.data;

      const version = sanitizeText(String(d.version || ''));
      const versionCode = Number(d.versionCode);
      const minAndroid = sanitizeText(String(d.minAndroid || 'Android 8.0+')).slice(0, 40);
      const abi = sanitizeText(String(d.abi || 'arm64-v8a')).slice(0, 32);
      const apkUrl = sanitizeText(String(d.apkUrl || ''));
      const mirrorUrl = sanitizeText(String(d.mirrorUrl || '')) || null;
      const apkFilename = sanitizeText(String(d.apkFilename || ''));
      const sizeBytes = Number(d.sizeBytes);
      const sha256 = sanitizeText(String(d.sha256 || '')).toUpperCase();
      const releasedAt = sanitizeText(String(d.releasedAt || ''));
      const mandatory = Boolean(d.mandatory);
      const isLatest = Boolean(d.isLatest);
      const changelog = Array.isArray(d.changelog)
        ? d.changelog.map((line) => sanitizeText(String(line))).filter(Boolean).slice(0, 25)
        : [];

      if (!/^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/.test(version)) {
        return send(jsonResponse({ error: 'Use semantic version like 1.1.0.' }, 400));
      }
      if (!Number.isInteger(versionCode) || versionCode < 1) {
        return send(jsonResponse({ error: 'Invalid versionCode.' }, 400));
      }
      if (!isSafeUrl(apkUrl)) {
        return send(jsonResponse({ error: 'apkUrl must be https/http or /downloads/...' }, 400));
      }
      if (mirrorUrl && !isSafeUrl(mirrorUrl)) {
        return send(jsonResponse({ error: 'mirrorUrl must be https/http or /downloads/...' }, 400));
      }
      if (!/^[a-zA-Z0-9._-]+\.apk$/.test(apkFilename)) {
        return send(jsonResponse({ error: 'Filename must end in .apk with safe characters.' }, 400));
      }
      if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) {
        return send(jsonResponse({ error: 'sizeBytes must be a positive integer.' }, 400));
      }
      if (!/^[A-F0-9]{64}$/.test(sha256)) {
        return send(jsonResponse({ error: 'SHA-256 must be 64 hex characters.' }, 400));
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(releasedAt)) {
        return send(jsonResponse({ error: 'Use YYYY-MM-DD release date.' }, 400));
      }
      if (changelog.length === 0) {
        return send(jsonResponse({ error: 'Add at least one changelog line.' }, 400));
      }

      try {
        if (isLatest) {
          await env.DB.prepare('UPDATE releases SET is_latest = 0').run();
        }
        const res = await env.DB.prepare(
          `INSERT INTO releases (
            version, version_code, min_android, abi, apk_url, mirror_url,
            apk_filename, size_bytes, sha256, released_at, mandatory, is_latest, changelog_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            version,
            versionCode,
            minAndroid,
            abi,
            apkUrl,
            mirrorUrl,
            apkFilename,
            sizeBytes,
            sha256,
            releasedAt,
            mandatory ? 1 : 0,
            isLatest ? 1 : 0,
            JSON.stringify(changelog)
          )
          .run();

        const createdId = Number(res.meta.last_row_id);
        await logAudit(env, auth.ipHash, 'release.create', 'release', createdId, { version, isLatest });
        const created = await env.DB.prepare('SELECT * FROM releases WHERE id = ?').bind(createdId).first();
        return send(jsonResponse({ release: formatRelease(created) }, 201, noStore));
      } catch (err) {
        if (String(err?.message || '').includes('UNIQUE')) {
          return send(jsonResponse({ error: 'Version or versionCode already exists.' }, 409));
        }
        return send(jsonResponse({ error: 'Could not save release.' }, 500));
      }
    }

    const relPromoteMatch = pathname.match(/^\/api\/admin\/releases\/(\d+)\/latest$/);
    if (method === 'PATCH' && relPromoteMatch) {
      const id = parsePositiveId(relPromoteMatch[1]);
      if (!id) return send(jsonResponse({ error: 'Invalid release ID.' }, 400));
      const row = await env.DB.prepare('SELECT id, version FROM releases WHERE id = ?').bind(id).first();
      if (!row) return send(jsonResponse({ error: 'Release not found.' }, 404));
      await env.DB.batch([
        env.DB.prepare('UPDATE releases SET is_latest = 0'),
        env.DB.prepare('UPDATE releases SET is_latest = 1 WHERE id = ?').bind(id),
      ]);
      await logAudit(env, auth.ipHash, 'release.promote', 'release', id, { version: row.version });
      return send(jsonResponse({ ok: true, id }, 200, noStore));
    }

    const relDeleteMatch = pathname.match(/^\/api\/admin\/releases\/(\d+)$/);
    if (method === 'DELETE' && relDeleteMatch) {
      const id = parsePositiveId(relDeleteMatch[1]);
      if (!id) return send(jsonResponse({ error: 'Invalid release ID.' }, 400));
      const row = await env.DB.prepare('SELECT id, version, is_latest FROM releases WHERE id = ?')
        .bind(id)
        .first();
      if (!row) return send(jsonResponse({ error: 'Release not found.' }, 404));
      if (row.is_latest) {
        return send(jsonResponse({ error: 'Cannot delete the active latest release.' }, 400));
      }
      await env.DB.prepare('DELETE FROM releases WHERE id = ?').bind(id).run();
      await logAudit(env, auth.ipHash, 'release.delete', 'release', id, { version: row.version });
      return send(jsonResponse({ ok: true, id }, 200, noStore));
    }

    if (method === 'GET' && pathname === '/api/admin/messages') {
      const { results } = await env.DB.prepare(
        'SELECT * FROM contact_messages ORDER BY id DESC LIMIT 200'
      ).all();
      return send(
        jsonResponse(
          {
            messages: (results || []).map((row) => ({
              id: row.id,
              name: row.name,
              email: row.email,
              subject: row.subject,
              message: row.message,
              status: row.status,
              createdAt: row.created_at,
            })),
          },
          200,
          noStore
        )
      );
    }

    const msgStatusMatch = pathname.match(/^\/api\/admin\/messages\/(\d+)\/status$/);
    if (method === 'PATCH' && msgStatusMatch) {
      const id = parsePositiveId(msgStatusMatch[1]);
      if (!id) return send(jsonResponse({ error: 'Invalid message ID.' }, 400));
      const parsed = await readJsonBody(request, 2048);
      if (parsed.error) return send(jsonResponse({ error: parsed.error }, parsed.status));
      const status = parsed.data.status;
      if (status !== 'open' && status !== 'archived') {
        return send(jsonResponse({ error: 'Status must be open or archived.' }, 400));
      }
      const res = await env.DB.prepare('UPDATE contact_messages SET status = ? WHERE id = ?')
        .bind(status, id)
        .run();
      if (!res.meta.changes) return send(jsonResponse({ error: 'Message not found.' }, 404));
      await logAudit(env, auth.ipHash, status === 'archived' ? 'message.archive' : 'message.reopen', 'message', id);
      return send(jsonResponse({ ok: true, id, status }, 200, noStore));
    }

    const msgDeleteMatch = pathname.match(/^\/api\/admin\/messages\/(\d+)$/);
    if (method === 'DELETE' && msgDeleteMatch) {
      const id = parsePositiveId(msgDeleteMatch[1]);
      if (!id) return send(jsonResponse({ error: 'Invalid message ID.' }, 400));
      const res = await env.DB.prepare('DELETE FROM contact_messages WHERE id = ?').bind(id).run();
      if (!res.meta.changes) return send(jsonResponse({ error: 'Message not found.' }, 404));
      await logAudit(env, auth.ipHash, 'message.delete', 'message', id);
      return send(jsonResponse({ ok: true, id }, 200, noStore));
    }

    return send(jsonResponse({ error: 'Admin endpoint not found.' }, 404));
  }

  return send(jsonResponse({ error: 'API endpoint not found.' }, 404));
}

// ---------- Worker Export ----------

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Handle /api/* requests through the Worker + D1
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, url, env, ctx);
      } catch (err) {
        console.error(JSON.stringify({ level: 'error', path: url.pathname, message: String(err?.message || err) }));
        return jsonResponse({ error: 'Internal server error.' }, 500);
      }
    }

    // Serve static assets from website/dist/ (and add noindex/no-store on /admin)
    const assetResponse = await env.ASSETS.fetch(request);
    if (url.pathname === '/admin') {
      const headers = new Headers(assetResponse.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      headers.set('Cache-Control', 'no-store');
      for (const [k, v] of Object.entries(BASE_SECURITY_HEADERS)) {
        headers.set(k, v);
      }
      return new Response(assetResponse.body, {
        status: assetResponse.status,
        headers,
      });
    }

    return assetResponse;
  },
};
