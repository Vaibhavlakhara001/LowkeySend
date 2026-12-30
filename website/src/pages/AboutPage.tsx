import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Lock, Zap } from 'lucide-react';
import { usePageMeta } from '../lib/seo';

export function AboutPage() {
  usePageMeta(
    'About — LowkeySend',
    'Learn why LowkeySend was built: calm, offline, original-quality wireless file sharing with no cloud middlemen, ads, or store fees.'
  );

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="lk-container max-w-4xl">
        <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">About</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
          File sharing should stay between your devices
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-lg max-w-[65ch]">
          LowkeySend started from a simple frustration: sending a 4K video or folder to a phone sitting right next to you shouldn&apos;t require uploading gigabytes to the cloud, signing into an account, or watching messaging apps crush the resolution.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          <article className="lk-card p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--ok-soft)] text-[var(--ok)]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold">Private by default</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              No analytics SDKs, no cloud relays, and no login walls. Every session uses a 4-digit approval PIN directly on your local network.
            </p>
          </article>

          <article className="lk-card p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <Zap className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold">Built for real speed</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Flutter UI paired with a native Kotlin Turbo 1 MB parallel streaming engine keeps transfers responsive and reliable on Android.
            </p>
          </article>

          <article className="lk-card p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold">Independent &amp; free</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Distributed directly from this website with SHA-256 checksums so LowkeySend stays free, ad-free, and fast to update.
            </p>
          </article>
        </div>

        <div className="mt-12 lk-card p-6 sm:p-8 bg-[var(--bg-subtle)]">
          <h2 className="text-xl font-bold">What&apos;s next on the roadmap</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[var(--muted)] list-disc pl-5">
            <li>In-app update checker wired directly to this website&apos;s <code className="font-mono text-xs">/api/version</code> manifest for v1.1+.</li>
            <li>Continued speed, reliability, and UX polish driven by community reviews and feature requests.</li>
            <li>Expanded platform support including a dedicated iOS companion app.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/downloads#reviews" className="lk-btn-primary">
              <span>Suggest a Feature</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/contact" className="lk-btn-secondary">Contact Us</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
