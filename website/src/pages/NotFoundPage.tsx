import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Download } from 'lucide-react';
import type { ReleaseInfo } from '../lib/api';
import { usePageMeta } from '../lib/seo';
import { DownloadButton } from '../components/DownloadButton';

export function NotFoundPage({ release }: { release: ReleaseInfo }) {
  usePageMeta(
    'Page Not Found (404) — LowkeySend',
    'The page you requested could not be found. Return to the LowkeySend homepage or download the official Android APK.',
    { noIndex: true }
  );

  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="lk-container max-w-2xl text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-[16px] bg-[var(--accent-soft)] text-[var(--accent)]">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </span>

        <p className="mt-6 font-mono text-sm font-semibold text-[var(--accent)]">ERROR 404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
          This page isn&apos;t here
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
          The link may be mistyped or moved. Jump back to the homepage or grab the latest LowkeySend APK below.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="lk-btn-primary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <DownloadButton
            release={release}
            label={`Download v${release.version}`}
          />
        </div>

        <nav aria-label="Helpful links" className="mt-10 pt-8 border-t border-[var(--border)]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Popular pages
          </p>
          <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
            <li><Link to="/features" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">Features</Link></li>
            <li><Link to="/how-it-works" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">How It Works</Link></li>
            <li>
              <Link to="/downloads" className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--accent)] transition-colors">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Downloads
              </Link>
            </li>
            <li><Link to="/faq" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">FAQ</Link></li>
            <li><Link to="/contact" className="text-[var(--text)] hover:text-[var(--accent)] transition-colors">Contact</Link></li>
          </ul>
        </nav>
      </div>
    </section>
  );
}
