import express from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { sanitizeText } from '../lib/sanitize.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { verifyTurnstileIfEnabled } from '../middleware/turnstile.js';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80),
  email: z.string().trim().email('Please enter a valid email address.').max(120),
  subject: z.string().trim().min(3, 'Please add a short subject.').max(120),
  message: z.string().trim().min(10, 'Please enter at least 10 characters.').max(2000),
  website: z.string().max(0).optional(), // honeypot
  captchaToken: z.string().max(2048).optional(),
});

export const contactRouter = express.Router();

contactRouter.post(
  '/',
  createRateLimiter({ name: 'contact-post', windowMs: 10 * 60_000, max: 6 }),
  verifyTurnstileIfEnabled,
  (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      if (req.body?.website) {
        return res.status(201).json({ ok: true });
      }
      const firstIssue = parsed.error.issues[0];
      return res.status(400).json({
        error: firstIssue?.message || 'Please check the contact form fields.',
        field: firstIssue?.path?.[0] || null,
      });
    }

    const name = sanitizeText(parsed.data.name);
    const email = sanitizeText(parsed.data.email).toLowerCase();
    const subject = sanitizeText(parsed.data.subject);
    const message = sanitizeText(parsed.data.message, { multiline: true });

    if (name.length < 2 || subject.length < 3 || message.length < 10) {
      return res.status(400).json({ error: 'Please complete all required fields.' });
    }

    const info = db
      .prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)')
      .run(name, email, subject, message);

    return res.status(201).json({
      ok: true,
      id: Number(info.lastInsertRowid),
    });
  }
);
