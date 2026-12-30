import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { z } from 'zod';
import { db, formatReleaseRow } from '../db.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');
const downloadsDir = path.resolve(backendRoot, process.env.DOWNLOADS_DIR || '../website/public/downloads');

const trackSchema = z.object({
  version: z.string().trim().min(1).max(32),
  source: z.enum(['primary', 'mirror']).default('primary'),
});

function getLatestRelease() {
  return db
    .prepare('SELECT * FROM releases WHERE is_latest = 1 ORDER BY version_code DESC LIMIT 1')
    .get() || db.prepare('SELECT * FROM releases ORDER BY version_code DESC LIMIT 1').get();
}

function safeDownloadPath(filename) {
  const cleanName = path.basename(filename);
  if (!cleanName || cleanName !== filename || !cleanName.toLowerCase().endsWith('.apk')) {
    return null;
  }
  const resolved = path.resolve(downloadsDir, cleanName);
  const relative = path.relative(downloadsDir, resolved);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return null;
  }
  return resolved;
}

export function isSafeHttpOrRelativeUrl(value) {
  if (value.startsWith('/downloads/') && !value.includes('..')) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const updatesRouter = express.Router();

updatesRouter.get('/version', (_req, res) => {
  const row = getLatestRelease();
  if (!row) {
    return res.status(404).json({ error: 'No release available yet.' });
  }
  res.set('Cache-Control', 'public, max-age=60');
  return res.json(formatReleaseRow(row));
});

updatesRouter.get('/releases', (_req, res) => {
  const rows = db.prepare('SELECT * FROM releases ORDER BY version_code DESC').all();
  res.set('Cache-Control', 'public, max-age=60');
  return res.json({
    releases: rows.map(formatReleaseRow),
  });
});

updatesRouter.get('/download/latest', (req, res) => {
  const row = getLatestRelease();
  if (!row) {
    return res.status(404).json({ error: 'No release available for download.' });
  }
  const release = formatReleaseRow(row);
  const useMirror = req.query.source === 'mirror';

  const recordDownload = (source) => {
    try {
      db.prepare('INSERT INTO download_events (release_version, source) VALUES (?, ?)').run(release.version, source);
    } catch {
      // Never block an APK download if metrics insert fails.
    }
  };

  if (useMirror && release.mirrorUrl && isSafeHttpOrRelativeUrl(release.mirrorUrl)) {
    recordDownload('mirror');
    return res.redirect(302, release.mirrorUrl);
  }

  // Serve directly if primary is a local APK file inside downloadsDir
  if (release.apkUrl.startsWith('/downloads/')) {
    const filePath = safeDownloadPath(path.basename(release.apkUrl));
    if (filePath && fs.existsSync(filePath)) {
      recordDownload('primary');
      const stat = fs.statSync(filePath);
      const safeName = path.basename(release.apkFilename).replace(/[^a-zA-Z0-9._-]/g, '_');
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=300');
      const stream = fs.createReadStream(filePath);
      stream.on('error', () => {
        if (!res.headersSent) {
          res.status(500).json({ error: 'Could not read APK file.' });
        } else {
          res.end();
        }
      });
      return stream.pipe(res);
    }
  }

  // Otherwise redirect to primary external URL if valid
  if (release.apkUrl.startsWith('https://') || release.apkUrl.startsWith('http://')) {
    recordDownload('primary');
    return res.redirect(302, release.apkUrl);
  }

  // Fallback to mirror if primary file is unavailable
  if (release.mirrorUrl && isSafeHttpOrRelativeUrl(release.mirrorUrl)) {
    recordDownload('mirror');
    return res.redirect(302, release.mirrorUrl);
  }

  return res.status(404).json({ error: 'APK file not found on server.' });
});

updatesRouter.post(
  '/downloads/track',
  createRateLimiter({ name: 'downloads-track', windowMs: 60_000, max: 30 }),
  (req, res) => {
    const parsed = trackSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid download event payload.' });
    }
    db.prepare('INSERT INTO download_events (release_version, source) VALUES (?, ?)').run(
      parsed.data.version,
      parsed.data.source
    );
    return res.status(201).json({ ok: true });
  }
);
