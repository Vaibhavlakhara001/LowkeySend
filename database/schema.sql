-- LowkeySend Companion Website — Database Schema (SQLite / Standard SQL)
-- Designed to work cleanly with Node.js built-in `node:sqlite` locally
-- and migrate smoothly to PostgreSQL / Supabase / Turso in production.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS releases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app_name TEXT NOT NULL DEFAULT 'LowkeySend',
  package_id TEXT NOT NULL DEFAULT 'com.lowkeysend.lowkeysend',
  version TEXT NOT NULL UNIQUE,
  version_code INTEGER NOT NULL UNIQUE,
  min_android TEXT NOT NULL DEFAULT 'Android 8.0+',
  abi TEXT NOT NULL DEFAULT 'arm64-v8a',
  apk_url TEXT NOT NULL,
  mirror_url TEXT,
  apk_filename TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
  sha256 TEXT NOT NULL CHECK (length(sha256) = 64),
  released_at TEXT NOT NULL,
  mandatory INTEGER NOT NULL DEFAULT 0 CHECK (mandatory IN (0, 1)),
  is_latest INTEGER NOT NULL DEFAULT 0 CHECK (is_latest IN (0, 1)),
  changelog_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  author TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'review' CHECK (category IN ('review', 'feature', 'bug')),
  rating INTEGER CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  device_model TEXT,
  app_version TEXT NOT NULL DEFAULT '1.0.0',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS download_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  release_version TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'primary' CHECK (source IN ('primary', 'mirror')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'archived')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id INTEGER,
  details_json TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_reviews_status_created ON reviews (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_category ON reviews (category);
CREATE INDEX IF NOT EXISTS idx_releases_latest ON releases (is_latest, version_code DESC);
CREATE INDEX IF NOT EXISTS idx_download_events_version ON download_events (release_version);
CREATE INDEX IF NOT EXISTS idx_contact_status ON contact_messages (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON admin_audit_logs (created_at DESC);
