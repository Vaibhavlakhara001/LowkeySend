import crypto from 'node:crypto';
import { logAdminAction } from '../lib/audit.js';

const MIN_TOKEN_LENGTH = 16;

// Stricter lockout window for failed admin authentication attempts
const FAILED_WINDOW_MS = 15 * 60_000;
const MAX_FAILED_ATTEMPTS = 10;
const failedAttempts = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of failedAttempts.entries()) {
    if (entry.resetAt <= now) failedAttempts.delete(ip);
  }
}, 60_000).unref();

function digestToken(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function getClientKey(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function isLockedOut(ip) {
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (entry.resetAt <= Date.now()) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailure(req, ip) {
  const now = Date.now();
  let entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + FAILED_WINDOW_MS };
    failedAttempts.set(ip, entry);
  }
  entry.count += 1;
  logAdminAction(req, 'admin.auth_failed', 'auth', null, { attempt: entry.count });
}

export function extractBearerToken(req) {
  const auth = req.get('authorization');
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const headerToken = req.get('x-admin-token');
  if (typeof headerToken === 'string') {
    return headerToken.trim();
  }
  return '';
}

export function requireAdmin(req, res, next) {
  const configured = (process.env.ADMIN_TOKEN || '').trim();
  if (configured.length < MIN_TOKEN_LENGTH || configured.startsWith('replace-with-')) {
    return res.status(503).json({
      error: 'Admin API is disabled until a strong ADMIN_TOKEN (16+ chars) is set in backend/.env.',
    });
  }

  const ip = getClientKey(req);
  if (isLockedOut(ip)) {
    res.set('Retry-After', '900');
    return res.status(429).json({
      error: 'Too many failed authentication attempts. Please wait 15 minutes and try again.',
    });
  }

  const provided = extractBearerToken(req);
  if (!provided) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const expectedDigest = digestToken(configured);
  const providedDigest = digestToken(provided);
  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    recordFailure(req, ip);
    return res.status(401).json({ error: 'Invalid admin token.' });
  }

  failedAttempts.delete(ip);
  return next();
}
