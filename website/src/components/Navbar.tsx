import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Check, Download, Menu, X } from 'lucide-react';
import type { ReleaseInfo } from '../lib/api';
import { trackDownload } from '../lib/api';
import { triggerDirectDownload } from '../lib/format';

const NAV_LINKS = [
  { to: '/features', label: 'Features' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/downloads', label: 'Downloads' },
  { to: '/faq', label: 'FAQ' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar({ release }: { release: ReleaseInfo }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleQuickDownload = () => {
    if (!release.apkUrl) return;
    triggerDirectDownload(release.apkUrl, release.apkFilename);
    trackDownload(release.version, 'primary');
    setDownloading(true);
    window.setTimeout(() => setDownloading(false), 2600);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-white/95 backdrop-blur-md">
      <div className="lk-container flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 shrink-0"
          aria-label="LowkeySend home"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent-soft)] p-1">
            <img src="/logo.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" aria-hidden="true" />
          </span>
          <span className="font-[var(--font-display)] text-[1.0625rem] font-bold tracking-tight text-[var(--text)]">
            LowkeySend
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-[var(--radius-chip)] px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'text-[var(--muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleQuickDownload}
            aria-live="polite"
            className="hidden sm:inline-flex lk-btn-primary !min-h-[40px] !px-4 !py-2 !text-sm whitespace-nowrap"
          >
            {downloading ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Downloading...</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download App</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-[var(--border)] bg-white text-[var(--text)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 top-16 z-30 bg-[#171a21]/15 lg:hidden"
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            id="mobile-nav"
            aria-label="Mobile navigation"
            className="relative z-40 lg:hidden border-t border-[var(--border)] bg-white px-5 pb-5 pt-3 shadow-[var(--shadow-subtle)]"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center rounded-[var(--radius-control)] px-3.5 text-[0.95rem] font-medium transition-colors ${
                      isActive
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text)] hover:bg-[var(--bg-subtle)]'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => {
                  handleQuickDownload();
                  setMenuOpen(false);
                }}
                className="lk-btn-primary w-full"
              >
                {downloading ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Downloading APK...</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download v{release.version} APK</span>
                  </>
                )}
              </button>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
