import express from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { sanitizeText } from '../lib/sanitize.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { verifyTurnstileIfEnabled } from '../middleware/turnstile.js';

const createReviewSchema = z.object({
  author: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(60),
  category: z.enum(['review', 'feature', 'bug']).default('review'),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  deviceModel: z.string().trim().max(60).optional().or(z.literal('')),
  appVersion: z.string().trim().regex(/^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/).default('1.0.0'),
  message: z.string().trim().min(8, 'Please write at least 8 characters.').max(1000),
  website: z.string().max(0).optional(), // honeypot field
  captchaToken: z.string().max(2048).optional(),
});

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

export const reviewsRouter = express.Router();

reviewsRouter.get('/', (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : 'all';
  const validCategories = ['review', 'feature', 'bug'];

  let rows;
  if (validCategories.includes(category)) {
    rows = db
      .prepare("SELECT * FROM reviews WHERE status = 'visible' AND category = ? ORDER BY id DESC LIMIT 100")
      .all(category);
  } else {
    rows = db
      .prepare("SELECT * FROM reviews WHERE status = 'visible' ORDER BY id DESC LIMIT 100")
      .all();
  }

  const summary = db
    .prepare(
      `SELECT
        COUNT(*) AS totalVisible,
        SUM(CASE WHEN category = 'review' THEN 1 ELSE 0 END) AS reviewCount,
        SUM(CASE WHEN category = 'feature' THEN 1 ELSE 0 END) AS featureCount,
        SUM(CASE WHEN category = 'bug' THEN 1 ELSE 0 END) AS bugCount,
        AVG(CASE WHEN category = 'review' AND rating IS NOT NULL THEN rating END) AS avgRating
       FROM reviews
       WHERE status = 'visible'`
    )
    .get();

  return res.json({
    reviews: rows.map(formatReview),
    summary: {
      totalVisible: Number(summary?.totalVisible || 0),
      reviewCount: Number(summary?.reviewCount || 0),
      featureCount: Number(summary?.featureCount || 0),
      bugCount: Number(summary?.bugCount || 0),
      avgRating: summary?.avgRating != null ? Number(Number(summary.avgRating).toFixed(1)) : null,
    },
  });
});

reviewsRouter.post(
  '/',
  createRateLimiter({ name: 'reviews-post', windowMs: 10 * 60_000, max: 10 }),
  verifyTurnstileIfEnabled,
  (req, res) => {
    const parsed = createReviewSchema.safeParse(req.body);
    if (!parsed.success) {
      if (req.body?.website) {
        return res.status(201).json({ ok: true });
      }
      const firstIssue = parsed.error.issues[0];
      return res.status(400).json({
        error: firstIssue?.message || 'Please check the form fields and try again.',
        field: firstIssue?.path?.[0] || null,
      });
    }

    const author = sanitizeText(parsed.data.author);
    const deviceModel = sanitizeText(parsed.data.deviceModel || '');
    const message = sanitizeText(parsed.data.message, { multiline: true });
    if (author.length < 2 || message.length < 8) {
      return res.status(400).json({ error: 'Please provide a valid name and message.' });
    }

    const { category, rating, appVersion } = parsed.data;
    const normalizedRating = category === 'review' ? (rating ?? 5) : null;
    const normalizedDevice = deviceModel.length > 0 ? deviceModel : null;

    // Never trust client status — always force 'visible' on creation
    const info = db
      .prepare(
        `INSERT INTO reviews (author, category, rating, device_model, app_version, message, status)
         VALUES (?, ?, ?, ?, ?, ?, 'visible')`
      )
      .run(author, category, normalizedRating, normalizedDevice, appVersion, message);

    const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(info.lastInsertRowid);
    return res.status(201).json({ review: formatReview(created) });
  }
);
