-- Optional Row-Level Security (RLS) reference if migrating from local SQLite
-- to PostgreSQL / Supabase in production. Do NOT run this against SQLite.

ALTER TABLE releases ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE download_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Public can only read releases and visible reviews
CREATE POLICY "Public read releases"
  ON releases FOR SELECT
  USING (true);

CREATE POLICY "Public read visible reviews"
  ON reviews FOR SELECT
  USING (status = 'visible');

-- Public can insert reviews (forced visible) and contact messages, never read/modify/delete
CREATE POLICY "Public insert visible reviews"
  ON reviews FOR INSERT
  WITH CHECK (status = 'visible');

CREATE POLICY "Public insert contact messages"
  ON contact_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public insert download events"
  ON download_events FOR INSERT
  WITH CHECK (true);

-- contact_messages, download_events, and admin_audit_logs have NO public SELECT/UPDATE/DELETE policies.
-- Backend service role bypasses RLS after verifying ADMIN_TOKEN.
