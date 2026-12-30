import { Link } from 'react-router-dom';
import { Mail, Phone, ShieldCheck } from 'lucide-react';
import type { ReleaseInfo } from '../lib/api';

export function Footer({ release }: { release: ReleaseInfo }) {
  const year = new Date().getFullYear();
  const supportEmail = (import.meta.env.VITE_SUPPORT_EMAIL || '').trim();
  const supportPhone = (import.meta.env.VITE_SUPPORT_PHONE || '').trim();
  const telHref = supportPhone ? `tel:${supportPhone.replace(/[^\d+]/g, '')}` : '';

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-subtle)]">
      <div className="lk-container py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link to="/" aria-label="LowkeySend home" className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] bg-[var(--accent-soft)] p-1">
                <img src="/logo.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" aria-hidden="true" />
              </span>
              <span className="font-[var(--font-display)] text-base font-bold text-[var(--text)]">
                LowkeySend
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] max-w-[26ch]">
              Share Files. Simply. Locally. Offline wireless transfers with zero cloud uploads.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-[var(--radius-chip)] bg-[var(--ok-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--ok)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>v{release.version} · No Play Store needed</span>
            </div>
            {(supportEmail || supportPhone) && (
              <div className="mt-4 space-y-1.5 text-xs">
                {supportEmail && (
                  <a
                    href={`mailto:${supportEmail}`}
                    className="flex items-center gap-1.5 text-[var(--muted)] hover:text-[var(--accent)] transition-colors [overflow-wrap:anywhere]"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{supportEmail}</span>
                  </a>
                )}
                {supportPhone && (
                  <a
                    href={telHref}
                    className="flex items-center gap-1.5 text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{supportPhone}</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Product
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li><Link to="/" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">Home</Link></li>
              <li><Link to="/features" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">Features</Link></li>
              <li><Link to="/how-it-works" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">How It Works</Link></li>
              <li><Link to="/downloads" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">Downloads</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Support
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li><Link to="/faq" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">FAQ</Link></li>
              <li><Link to="/about" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">About</Link></li>
              <li><Link to="/contact" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">Contact</Link></li>
              <li>
                <a href="/version.json" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">
                  Update Manifest (JSON)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Legal
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li><Link to="/privacy" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} LowkeySend. Package <code className="font-mono text-[11px]">{release.packageId}</code>.</p>
          <p>Direct local transfers only — verify SHA-256 checksum on the Downloads page.</p>
        </div>
      </div>
    </footer>
  );
}
