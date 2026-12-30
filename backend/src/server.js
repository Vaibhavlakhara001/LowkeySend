import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { initDatabase } from './db.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import { updatesRouter } from './routes/updates.js';
import { reviewsRouter } from './routes/reviews.js';
import { contactRouter } from './routes/contact.js';
import { adminRouter } from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

initDatabase();

const app = express();
const isProd = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '127.0.0.1';

if (process.env.TRUST_PROXY === 'true' || process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.disable('x-powered-by');

// Enforce HTTPS in production when behind a reverse proxy (Cloudflare, Render, Railway, Fly)
if (isProd && process.env.FORCE_HTTPS !== 'false') {
  app.use((req, res, next) => {
    const proto = req.get('x-forwarded-proto');
    if (proto && proto !== 'https') {
      const targetHost = req.get('host');
      if (targetHost) {
        return res.redirect(301, `https://${targetHost}${req.originalUrl}`);
      }
    }
    return next();
  });
}

// Strict security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: isProd
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);
app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  next();
});

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / non-browser requests (mobile app update check, health checks)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Token'],
    maxAge: 600,
  })
);

// Global rate limit to blunt scraping/flooding across all API endpoints
app.use('/api', createRateLimiter({ name: 'global-api', windowMs: 60_000, max: 120 }));
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', updatesRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/contact', contactRouter);
app.use('/api/admin', adminRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Centralized error handler — never leaks stack traces or internals
app.use((err, _req, res, _next) => {
  if (err?.message === 'Origin not allowed by CORS') {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON body.' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload is too large.' });
  }
  if (!isProd) {
    console.error('[api error]', err?.message || err);
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

app.listen(port, host, () => {
  console.log(`LowkeySend API listening on http://${host}:${port} (${isProd ? 'production' : 'development'})`);
});
