import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '..');

const dbPath = path.resolve(backendRoot, process.env.DB_PATH || '../database/lowkeysend.sqlite');
const schemaPath = path.resolve(backendRoot, '../database/schema.sql');
const seedPath = path.resolve(backendRoot, '../database/seed.sql');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

export const db = new DatabaseSync(dbPath);

export function initDatabase() {
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  const countRow = db.prepare('SELECT COUNT(*) AS count FROM releases').get();
  if (!countRow || Number(countRow.count) === 0) {
    const seedSql = fs.readFileSync(seedPath, 'utf8');
    db.exec(seedSql);
  }
}

export function formatReleaseRow(row) {
  if (!row) return null;
  let changelog = [];
  try {
    const parsed = JSON.parse(row.changelog_json);
    if (Array.isArray(parsed)) {
      changelog = parsed.filter((item) => typeof item === 'string');
    }
  } catch {
    changelog = [];
  }

  const overridePrimary = (process.env.PRIMARY_APK_URL || '').trim();
  const overrideMirror = (process.env.MIRROR_APK_URL || '').trim();

  const isLatest = Boolean(row.is_latest);
  const apkUrl = isLatest && overridePrimary ? overridePrimary : row.apk_url;
  const mirrorUrl = isLatest && overrideMirror ? overrideMirror : row.mirror_url || null;

  return {
    id: row.id,
    app: row.app_name,
    packageId: row.package_id,
    version: row.version,
    versionCode: row.version_code,
    minAndroid: row.min_android,
    abi: row.abi,
    apkUrl,
    mirrorUrl,
    apkFilename: row.apk_filename,
    sizeBytes: row.size_bytes,
    sha256: row.sha256,
    releasedAt: row.released_at,
    mandatory: Boolean(row.mandatory),
    isLatest,
    changelog,
    createdAt: row.created_at,
  };
}
