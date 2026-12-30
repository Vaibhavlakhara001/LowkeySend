/**
 * Optional Cloudflare Turnstile verification middleware.
 * - If TURNSTILE_SECRET_KEY is configured in backend/.env, requests MUST include a valid
 *   `captchaToken` verified directly with Cloudflare's siteverify API.
 * - If unset (local dev), requests proceed using rate-limiting + honeypot protection.
 */
export async function verifyTurnstileIfEnabled(req, res, next) {
  const secret = (process.env.TURNSTILE_SECRET_KEY || '').trim();
  if (!secret) {
    return next();
  }

  const token = typeof req.body?.captchaToken === 'string' ? req.body.captchaToken.trim() : '';
  if (!token) {
    return res.status(400).json({ error: 'Please complete the CAPTCHA verification.' });
  }

  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token);
    if (req.ip) form.set('remoteip', req.ip);

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return res.status(502).json({ error: 'CAPTCHA verification service unavailable. Please retry.' });
    }
    const result = await response.json();
    if (!result?.success) {
      return res.status(403).json({ error: 'CAPTCHA check failed. Please try again.' });
    }
    return next();
  } catch {
    return res.status(502).json({ error: 'Could not verify CAPTCHA right now. Please retry.' });
  }
}
