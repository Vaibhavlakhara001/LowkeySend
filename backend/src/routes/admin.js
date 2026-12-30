import express from 'express';
import { z } from 'zod';
import { db, formatReleaseRow } from '../db.js';
import { logAdminAction } from '../lib/audit.js';
import { sanitizeText } from '../lib/sanitize.js';
import { requireAdmin } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { isSafeHttpOrRelativeUrl } from './updates.js';

const reviewStatusSchema = z.object({
  status: z.enum(['visible', 'hidden']),
});

const messageStatusSchema = z.object({
  status: z.enum(['open', 'archived']),
});

const releaseSchema = z.object({
  version: z.string().trim().regex(/^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/, 'Use semantic version like 1.1.0.'),
  versionCode: z.number().int().min(1).max(1_000_000),
  minAndroid: z.string().trim().min(3).max(40).default('Android 8.0+'),
  abi: z.string().trim().min(2).max(32).default('arm64-v8a'),
  apkUrl: z.string().trim().min(1).max(500).refine(isSafeHttpOrRelativeUrl, {
    message: 'apkUrl must be an https/http URL or a /downloads/... path.',
  }),
  mirrorUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || isSafeHttpOrRelativeUrl(v), {
      message: 'mirrorUrl must be an https/http URL or a /downloads/... path.',
    }),
  apkFilename: z.string().trim().regex(/^[a-zA-Z0-9._-]+\.apk$/, 'Filename must end in .apk with safe characters.'),
  sizeBytes: z.number().int().positive(),
  sha256: z.string().trim().toUpperCase().regex(/^[A-F0-9]{64}$/, 'SHA-256 must be 64 hex characters.'),
  releasedAt: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format.'),
  mandatory: z.boolean().default(false),
  isLatest: z.boolean().default(false),
  changelog: z.array(z.string().trim().min(2).max(240)).min(1, 'Add at least one changelog line.').max(25),
});

function parseId(raw) {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export const adminRouter = express.Router();

adminRouter.use(createRateLimiter({ name: 'admin', windowMs: 60_000, max: 60 }));
adminRouter.use(requireAdmin);

adminRouter.get('/overview', (_req, res) => {
  const downloads = db.prepare('SELECT COUNT(*) AS count FROM download_events').get();
  const reviews = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'visible' THEN 1 ELSE 0 END) AS visible,
        SUM(CASE WHEN status = 'hidden' THEN 1 ELSE 0 END) AS hidden,
        AVG(CASE WHEN category = 'review' AND status = 'visible' AND rating IS NOT NULL THEN rating END) AS avgRating
       FROM reviews`
    )
    .get();
  const messages = db
    .prepare("SELECT COUNT(*) AS openCount FROM contact_messages WHERE status = 'open'")
    .get();
  const latest = db
    .prepare('SELECT version, version_code FROM releases WHERE is_latest = 1 ORDER BY version_code DESC LIMIT 1')
    .get();

  res.set('Cache-Control', 'no-store');
  return res.json({
    totalDownloads: Number(downloads?.count || 0),
    totalReviews: Number(reviews?.total || 0),
    visibleReviews: Number(reviews?.visible || 0),
    hiddenReviews: Number(reviews?.hidden || 0),
    avgRating: reviews?.avgRating != null ? Number(Number(reviews.avgRating).toFixed(1)) : null,
    openMessages: Number(messages?.openCount || 0),
    latestVersion: latest?.version || '1.0.0',
  });
});

adminRouter.get('/audit-logs', (_req, res) => {
  const rows = db.prepare('SELECT * FROM admin_audit_logs ORDER BY id DESC LIMIT 100').all();
  res.set('Cache-Control', 'no-store');
  return res.json({
    logs: rows.map((row) => ({
      id: row.id,
      action: row.action,
      targetType: row.target_type,
      targetId: row.target_id,
      details: row.details_json ? JSON.parse(row.details_json) : null,
      ipHash: row.ip_hash,
      createdAt: row.created_at,
    })),
  });
});

adminRouter.get('/reviews', (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : 'all';
  const rows =
    status === 'visible' || status === 'hidden'
      ? db.prepare('SELECT * FROM reviews WHERE status = ? ORDER BY id DESC LIMIT 300').all(status)
      : db.prepare('SELECT * FROM reviews ORDER BY id DESC LIMIT 300').all();

  res.set('Cache-Control', 'no-store');
  return res.json({
    reviews: rows.map((row) => ({
      id: row.id,
      author: row.author,
      category: row.category,
      rating: row.rating,
      deviceModel: row.device_model || null,
      appVersion: row.app_version,
      message: row.message,
      status: row.status,
      createdAt: row.created_at,
    })),
  });
});

adminRouter.patch('/reviews/:id/status', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid review ID.' });

  const parsed = reviewStatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Status must be visible or hidden.' });

  const result = db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(parsed.data.status, id);
  if (result.changes === 0) return res.status(404).json({ error: 'Review not found.' });

  logAdminAction(req, parsed.data.status === 'hidden' ? 'review.hide' : 'review.unhide', 'review', id);
  return res.json({ ok: true, id, status: parsed.data.status });
});

adminRouter.delete('/reviews/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid review ID.' });

  const result = db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Review not found.' });

  logAdminAction(req, 'review.delete', 'review', id);
  return res.json({ ok: true, id });
});

adminRouter.get('/releases', (_req, res) => {
  const rows = db.prepare('SELECT * FROM releases ORDER BY version_code DESC').all();
  res.set('Cache-Control', 'no-store');
  return res.json({ releases: rows.map(formatReleaseRow) });
});

adminRouter.post('/releases', (req, res) => {
  const parsed = releaseSchema.safeParse(req.body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return res.status(400).json({ error: firstIssue?.message || 'Invalid release fields.' });
  }

  const data = parsed.data;
  const cleanChangelog = data.changelog.map((line) => sanitizeText(line)).filter(Boolean);
  if (cleanChangelog.length === 0) {
    return res.status(400).json({ error: 'Add at least one valid changelog line.' });
  }

  try {
    if (data.isLatest) {
      db.prepare('UPDATE releases SET is_latest = 0').run();
    }
    const info = db
      .prepare(
        `INSERT INTO releases (
          version, version_code, min_android, abi, apk_url, mirror_url,
          apk_filename, size_bytes, sha256, released_at, mandatory, is_latest, changelog_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.version,
        data.versionCode,
        sanitizeText(data.minAndroid),
        sanitizeText(data.abi),
        data.apkUrl,
        data.mirrorUrl || null,
        data.apkFilename,
        data.sizeBytes,
        data.sha256,
        data.releasedAt,
        data.mandatory ? 1 : 0,
        data.isLatest ? 1 : 0,
        JSON.stringify(cleanChangelog)
      );

    const createdId = Number(info.lastInsertRowid);
    logAdminAction(req, 'release.create', 'release', createdId, {
      version: data.version,
      isLatest: data.isLatest,
    });
    const created = db.prepare('SELECT * FROM releases WHERE id = ?').get(createdId);
    return res.status(201).json({ release: formatReleaseRow(created) });
  } catch (err) {
    if (String(err?.message || '').includes('UNIQUE')) {
      return res.status(409).json({ error: 'A release with that version or versionCode already exists.' });
    }
    return res.status(500).json({ error: 'Could not save release.' });
  }
});

adminRouter.patch('/releases/:id/latest', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid release ID.' });

  const exists = db.prepare('SELECT id, version FROM releases WHERE id = ?').get(id);
  if (!exists) return res.status(404).json({ error: 'Release not found.' });

  db.prepare('UPDATE releases SET is_latest = 0').run();
  db.prepare('UPDATE releases SET is_latest = 1 WHERE id = ?').run(id);
  logAdminAction(req, 'release.promote', 'release', id, { version: exists.version });
  return res.json({ ok: true, id });
});

adminRouter.delete('/releases/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid release ID.' });

  const row = db.prepare('SELECT id, version, is_latest FROM releases WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Release not found.' });
  if (row.is_latest) {
    return res.status(400).json({ error: 'Cannot delete the active latest release. Promote another version first.' });
  }

  db.prepare('DELETE FROM releases WHERE id = ?').run(id);
  logAdminAction(req, 'release.delete', 'release', id, { version: row.version });
  return res.json({ ok: true, id });
});

adminRouter.get('/messages', (_req, res) => {
  const rows = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 200').all();
  res.set('Cache-Control', 'no-store');
  return res.json({
    messages: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      subject: row.subject,
      message: row.message,
      status: row.status,
      createdAt: row.created_at,
    })),
  });
});

adminRouter.patch('/messages/:id/status', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid message ID.' });

  const parsed = messageStatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Status must be open or archived.' });

  const result = db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(parsed.data.status, id);
  if (result.changes === 0) return res.status(404).json({ error: 'Message not found.' });

  logAdminAction(req, parsed.data.status === 'archived' ? 'message.archive' : 'message.reopen', 'message', id);
  return res.json({ ok: true, id, status: parsed.data.status });
});

adminRouter.delete('/messages/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid message ID.' });

  const result = db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
  if (result.changes === 0) return res.status(404).json({ error: 'Message not found.' });

  logAdminAction(req, 'message.delete', 'message', id);
  return res.json({ ok: true, id });
});
