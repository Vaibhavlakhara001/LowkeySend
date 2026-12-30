# LowkeySend — Step-by-Step Cloudflare Deploy Guide (Guided Mode)

Run these commands yourself inside PowerShell from:
```powershell
cd c:\Users\lakha\.gemini\antigravity\scratch\LowkeySend-Website
```

## What Each File Does

| File | Public or Private? | Purpose |
| :--- | :--- | :--- |
| `wrangler.jsonc` | Safe (no secrets) | Tells Cloudflare: Worker name, `website/dist/` folder, `worker/index.js`, and D1 binding `DB`. |
| `worker/index.js` | Runs on server only | Handles all `/api/*` requests + security headers on `/admin`. Users never see this source code. |
| `website/dist/` | Public (built UI) | Your React pages, CSS, JS, logo, favicons, and `version.json`. |
| `database/schema.sql` & `seed.sql` | Safe (no user data) | Creates tables (`releases`, `reviews`, `download_events`, `contact_messages`, `admin_audit_logs`) in D1. |
| `backend/.env` | **SECRET — NEVER PUSH** | Local-only `ADMIN_TOKEN`. Ignored by `.gitignore`. |
| `database/*.sqlite` | **LOCAL ONLY — NEVER PUSH** | Local dev database. Live users' data lives in Cloudflare D1 in the cloud. |

---

## Step 1 — Log in to Cloudflare (once)

```powershell
npx wrangler login
```
A browser tab opens → click **Allow**.

*(Check who you're signed in as anytime with `npx wrangler whoami`.)*

---

## Step 2 — Create your Cloud Database (D1)

```powershell
npx wrangler d1 create lowkeysend-db
```
Cloudflare prints something like:
```jsonc
{
  "binding": "DB",
  "database_name": "lowkeysend-db",
  "database_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
}
```
Copy that real `database_id` and replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` inside **`wrangler.jsonc`**.

---

## Step 3 — Push your Tables + v1.0.0 Release Row

```powershell
npx wrangler d1 execute lowkeysend-db --remote --file=./database/schema.sql
npx wrangler d1 execute lowkeysend-db --remote --file=./database/seed.sql
```
Tip: You can verify the row is live with:
```powershell
npx wrangler d1 execute lowkeysend-db --remote --command="SELECT version, size_bytes, is_latest FROM releases;"
```

---

## Step 4 — Save Secrets Safely (Encrypted Vault — NOT in code!)

Generate a fresh strong token (copy the output — save it in your password manager!):
```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Store it in Cloudflare's encrypted secret vault:
```powershell
npx wrangler secret put ADMIN_TOKEN
```
*(Optional — adds a custom salt for hashing admin IPs in the audit log):*
```powershell
npx wrangler secret put AUDIT_SALT
```
*(Optional — enables Cloudflare Turnstile CAPTCHA check on reviews & contact):*
```powershell
npx wrangler secret put TURNSTILE_SECRET_KEY
```

---

## Step 5 — Build & Deploy Live!

```powershell
npm run build:web
npx wrangler deploy
```
Cloudflare prints your live HTTPS URL (for example `https://lowkeysend.<your-subdomain>.workers.dev`).

Test it:
- Home: `https://lowkeysend.<your-subdomain>.workers.dev/`
- Live API: `https://lowkeysend.<your-subdomain>.workers.dev/api/version`
- Downloads & Reviews: `https://lowkeysend.<your-subdomain>.workers.dev/downloads`
- Admin Panel: `https://lowkeysend.<your-subdomain>.workers.dev/admin` (enter the `ADMIN_TOKEN` you set in Step 4!)

---

## Future Updates (after v1.0.0)

- **Design/text change:** Just re-run Step 5 (`npm run build:web` then `npx wrangler deploy`).
- **Larger `v1.1+` APK (> 25 MiB):** Cloudflare Workers Static Assets caps single files at **25 MiB** (your `v1.0.0` APK is `24.50 MiB`). Upload future APKs to **GitHub Releases** or **Cloudflare R2**, then paste the direct HTTPS URL in `/admin` → **Releases**.
