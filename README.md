# LowkeySend Official Website

Official website, APK distribution hub, update manifest API (`version.json`), community reviews/recommendations, and protected admin moderation panel for **LowkeySend** (`com.lowkeysend.lowkeysend`).

Built in a dedicated sibling folder so the mobile app repo (`lowkeysend/`) remains untouched.

## Structure

- `website/` — React + Vite + TypeScript + Tailwind CSS (9 public pages + `/admin` panel)
- `backend/` — Node.js 24 + Express + `zod` REST API
- `database/` — SQLite schema (`schema.sql`), verified `v1.0.0` seed (`seed.sql`), and local DB

## Local Development

### 1. Start the Backend API

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Generate a strong ADMIN_TOKEN and paste it into backend/.env:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
npm run dev
```

Backend runs at `http://127.0.0.1:4000`. The SQLite database is automatically initialized from `database/schema.sql` and `database/seed.sql`.

### 2. Start the Website

```powershell
cd website
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests directly to `http://127.0.0.1:4000`.

### 3. Open the Admin Panel

Visit `http://localhost:5173/admin` and enter your `ADMIN_TOKEN` from `backend/.env` to:
- **Hide / Unhide** or **Delete** user reviews & recommendations
- Publish future **v1.1+** releases (primary APK URL + optional GitHub Releases mirror URL + SHA-256 + changelog)
- View anonymous APK download counts and contact messages

## Dual APK Download Setup

- **Primary download (auto-download):** Serves the verified `v1.0.0` APK (`25,692,630` bytes, SHA-256 `2E9F6B6DCF4A939D1A6B708E6C8A80C20456952865F89B2F1F05B4A0A4B4162F`) from `website/public/downloads/LowkeySend-v1.0.0-arm64.apk`.
- **Mirror fallback (optional):** Leave blank locally or add your real GitHub Releases / Cloudflare R2 direct asset URL in `/admin` (or `MIRROR_APK_URL` in `backend/.env`). No fake mirror link is shown when empty.

## Free Hosting Guide

- **`website/`**: Deploy the `website/dist/` build free on **Cloudflare Pages**, **Vercel**, or **Netlify** (`public/_redirects` and `vercel.json` are included for SPA routing).
- **`backend/`**: Deploy on **Render**, **Railway**, or **Fly.io** (set `ADMIN_TOKEN`, `ALLOWED_ORIGINS`, and `PRIMARY_APK_URL` / `MIRROR_APK_URL`). Note: on ephemeral hosts, attach a persistent disk for `database/lowkeysend.sqlite` or switch to Turso/Supabase/Postgres using `database/schema.sql`.
- **Large APKs**: Host release APKs on **GitHub Releases** for free unlimited CDN bandwidth, then set that direct asset URL as primary or mirror.
