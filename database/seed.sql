-- LowkeySend v1.0.0 Release Seed (uses verified real release APK metadata)
-- Note: mirror_url is intentionally NULL until you upload the APK to GitHub Releases or R2.

INSERT OR IGNORE INTO releases (
  app_name,
  package_id,
  version,
  version_code,
  min_android,
  abi,
  apk_url,
  mirror_url,
  apk_filename,
  size_bytes,
  sha256,
  released_at,
  mandatory,
  is_latest,
  changelog_json
) VALUES (
  'LowkeySend',
  'com.lowkeysend.lowkeysend',
  '1.0.0',
  1,
  'Android 8.0+',
  'arm64-v8a',
  '/downloads/LowkeySend-v1.0.0-arm64.apk',
  NULL,
  'LowkeySend-v1.0.0-arm64.apk',
  25692630,
  '2E9F6B6DCF4A939D1A6B708E6C8A80C20456952865F89B2F1F05B4A0A4B4162F',
  '2026-12-30',
  0,
  1,
  '["Original-quality wireless sharing for Photos, Videos, Files, Folders, and Installed Apps (.apk)","Zero-internet LAN / Auto-Hotspot transfer with 1-scan bidirectional QR auto-connect","Turbo 1 MB native parallel streaming engine","Browser Portal (http://<ip>:5331) with 4-digit PIN for PC and iPhone","Offline APK sharing so anyone can receive and install LowkeySend without internet","Direct Open/Install support for received files and APKs"]'
);
