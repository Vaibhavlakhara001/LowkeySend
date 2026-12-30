import crypto from 'node:crypto';
import { db } from '../db.js';

function hashIp(req) {
  const ip = req?.ip || req?.socket?.remoteAddress || 'unknown';
  const salt = (process.env.AUDIT_SALT || process.env.ADMIN_TOKEN || 'lowkeysend-audit').slice(0, 32);
  return crypto.createHash('sha256').update(`${salt}:${ip}`, 'utf8').digest('hex').slice(0, 16);
}

export function logAdminAction(req, action, targetType, targetId = null, details = null) {
  try {
    db.prepare(
      `INSERT INTO admin_audit_logs (action, target_type, target_id, details_json, ip_hash)
       VALUES (?, ?, ?, ?, ?)`
    ).run(
      String(action).slice(0, 64),
      String(targetType).slice(0, 32),
      targetId != null ? Number(targetId) : null,
      details ? JSON.stringify(details).slice(0, 500) : null,
      hashIp(req)
    );
  } catch {
    // Keep audit logging non-fatal, though errors are unexpected.
  }
}
