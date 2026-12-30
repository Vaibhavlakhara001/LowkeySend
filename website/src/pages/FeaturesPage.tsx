import { Link } from 'react-router-dom';
import { Check, Minus, ArrowRight } from 'lucide-react';
import type { ReleaseInfo } from '../lib/api';
import { usePageMeta } from '../lib/seo';
import { CORE_FEATURES } from '../data/siteContent';
import { FeatureIcon, type FeatureIconName } from '../components/FeatureIcon';
import { DownloadButton } from '../components/DownloadButton';
import { Reveal } from '../components/Reveal';

const COMPARISON_ROWS = [
  { label: 'Original photo & 4K video quality', lowkey: true, typical: false },
  { label: 'Works with zero internet / mobile data', lowkey: true, typical: false },
  { label: 'No account or login required', lowkey: true, typical: false },
  { label: 'No file size cap imposed by cloud servers', lowkey: true, typical: false },
  { label: 'Browser Portal for PC & iPhone (4-digit PIN)', lowkey: true, typical: false },
  { label: 'Share installed APKs offline', lowkey: true, typical: false },
  { label: 'Optional SHA-256 file integrity verification', lowkey: true, typical: false },
];

export function FeaturesPage({ release }: { release: ReleaseInfo }) {
  usePageMeta(
    'Features — LowkeySend',
    'Explore LowkeySend v1.0 features: original-quality sharing, zero-internet LAN/Auto-Hotspot, 1-scan QR connect, Turbo 1 MB streaming, Browser Portal, and offline APK sharing.'
  );

  return (
    <div className="bg-white">
      <section className="pt-14 pb-12 sm:pt-20 sm:pb-16">
        <div className="lk-container">
          <div className="max-w-[62ch]">
            <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">Features</span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Simple tools, full quality, local speed
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              LowkeySend strips away cloud uploads, accounts, and compression so moving photos, videos, folders, and apps feels effortless.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-24">
        <div className="lk-container">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {CORE_FEATURES.map((feature, index) => (
              <Reveal key={feature.id} delayMs={(index % 2) * 60}>
                <article className="lk-card lk-card-hover h-full p-7">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--accent)]">
                    <FeatureIcon name={feature.icon as FeatureIconName} />
                  </div>
                  <h2 className="mt-4 text-xl font-bold">{feature.title}</h2>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--text)]/90">
                    {feature.summary}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
                    {feature.detail}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Calm Comparison Table */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-16 sm:py-24">
        <div className="lk-container">
          <Reveal>
            <div className="max-w-[54ch]">
              <h2 className="text-2xl font-bold sm:text-3xl">
                Local-first vs. cloud &amp; chat apps
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Why sending directly over your local Wi-Fi beats uploading files just to move them across the room.
              </p>
            </div>
          </Reveal>

          {/* Mobile card layout (zero horizontal scrolling) */}
          <div className="mt-8 space-y-3 sm:hidden">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.label} className="lk-card p-4">
                <p className="text-sm font-semibold text-[var(--text)]">{row.label}</p>
                <div className="mt-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ok)]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    LowkeySend: Yes
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[var(--muted)]">
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    Typical: No
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet / Desktop comparison table */}
          <div className="mt-8 hidden sm:block rounded-[var(--radius-card)] border border-[var(--border)] bg-white overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--bg-subtle)]/70">
                  <th scope="col" className="px-6 py-4 font-semibold text-[var(--text)]">Capability</th>
                  <th scope="col" className="px-6 py-4 font-semibold text-[var(--accent)] text-center">LowkeySend</th>
                  <th scope="col" className="px-6 py-4 font-semibold text-[var(--muted)] text-center">Typical Chat / Cloud</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label}>
                    <td className="px-6 py-4 text-[var(--text)]">{row.label}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ok-soft)] text-[var(--ok)]">
                        <Check className="h-4 w-4" aria-label="Yes" />
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-alt)] text-[var(--muted)]">
                        <Minus className="h-4 w-4" aria-label="Limited or no" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <DownloadButton release={release} label={`Download v${release.version} APK`} />
            <Link to="/downloads" className="lk-btn-secondary">
              <span>See release notes &amp; SHA-256</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
