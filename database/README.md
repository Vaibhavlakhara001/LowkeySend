# LowkeySend Website — Database

Local SQLite schema & seed data powered by Node.js 24's built-in `node:sqlite`. On backend startup, `backend/src/db.js` automatically applies `schema.sql` and `seed.sql` into `database/lowkeysend.sqlite`.

## Tables

| Table | Purpose |
| :--- | :--- |
| `releases` | Version manifest powering `/api/version`, `/api/releases`, and auto-download links (`apk_url` primary + optional `mirror_url` fallback). |
| `reviews` | User reviews, feature requests, and bug reports. Posts go live immediately with `status = 'visible'`. Admins can toggle `'hidden'` or delete permanently in `/admin`. |
| `download_events` | Anonymous counter recording `primary` / `mirror` download clicks per version (no IP or personal data stored). |
| `contact_messages` | Messages submitted through the `/contact` page for review in `/admin`. |

## Publishing a Future Release (`v1.1+`)

Use the **Admin Panel** (`/admin` → **Releases** tab) or insert directly:

1. Build your signed release APK and compute its byte size + SHA-256 hash:
   ```powershell
   Get-FileHash "LowkeySend-v1.1.0-arm64.apk" -Algorithm SHA256
   (Get-Item "LowkeySend-v1.1.0-arm64.apk").Length
   ```
2. Place the APK in `website/public/downloads/` (and/or upload to GitHub Releases for `mirror_url`).
3. Add the release in `/admin` and mark **Set as Latest** — `/api/version` updates immediately.
4. Also update `website/public/version.json` if you deploy a static fallback copy.
