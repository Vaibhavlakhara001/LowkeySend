import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  FileCode2,
  History,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { ReleaseInfo } from '../lib/api';
import { fetchReleases } from '../lib/api';
import { formatBytes, formatDate } from '../lib/format';
import { usePageMeta } from '../lib/seo';
import { SIDELOAD_STEPS } from '../data/siteContent';
import { DownloadButton } from '../components/DownloadButton';
import { ReviewsSection } from '../components/ReviewsSection';
import { Reveal } from '../components/Reveal';

export function DownloadsPage({ release }: { release: ReleaseInfo }) {
  usePageMeta(
    'Downloads — LowkeySend APK',
    'Download the official verified LowkeySend v1.0.0 Android APK with SHA-256 checksum, sideload guide, release history, and community reviews.'
  );

  const [releases, setReleases] = useState<ReleaseInfo[]>([release]);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    setReleases((prev) => (prev.length <= 1 ? [release] : prev));
    fetchReleases()
      .then((list) => {
        if (list.length > 0) setReleases(list);
      })
      .catch(() => {
        // Keep current active release fallback
      });
  }, [release]);

  const handleCopyHash = async () => {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(release.sha256);
      setCopiedHash(true);
      window.setTimeout(() => setCopiedHash(false), 2200);
    } catch {
      setCopyError('Copy blocked by browser — select the hash and copy manually.');
    }
  };

  return (
    <div className="bg-white">
      <section className="pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="lk-container">
          <div className="max-w-[62ch]">
            <span className="lk-chip bg-[var(--ok-soft)] text-[var(--ok)]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Official Direct Download
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              Download LowkeySend
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Get the verified Android APK directly from this site — no Play Store fees, no ads, and no login required.
            </p>
          </div>

          {/* Primary Release Card */}
          <div className="mt-10 lk-card p-6 sm:p-8 shadow-[var(--shadow-subtle)]">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-[var(--accent-soft)] p-2">
                  <img src="/logo.png" alt="LowkeySend" width={40} height={40} className="h-10 w-10 object-contain" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold sm:text-2xl">
                      LowkeySend v{release.version}
                    </h2>
                    <span className="lk-chip bg-[var(--ok-soft)] text-[var(--ok)]">Latest</span>
                  </div>
                  <p className="mt-1 text-sm text-[var(--muted)] tabular-nums">
                    Released {formatDate(release.releasedAt)} · {formatBytes(release.sizeBytes)} · {release.abi} · {release.minAndroid}
                  </p>
                  <p className="mt-1 text-xs font-mono text-[var(--muted)]">
                    {release.packageId} (code {release.versionCode})
                  </p>
                </div>
              </div>

              <DownloadButton
                release={release}
                size="lg"
                label={`Download ${release.apkFilename}`}
                showMirror
              />
            </div>

            {/* Collapsible SHA-256 verification strip */}
            <details className="mt-6 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-subtle)]">
              <summary className="flex min-h-[46px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-alt)]/60 rounded-[var(--radius-control)] transition-colors">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span>Verify file integrity (SHA-256)</span>
                </span>
                <ChevronDown className="lk-faq-chevron h-4 w-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
              </summary>
              <div className="border-t border-[var(--border)] px-4 pb-4 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[var(--muted)]">
                    Compare this fingerprint with your downloaded APK to confirm it wasn&apos;t altered or corrupted.
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyHash}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-chip)] border border-[var(--border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-alt)] transition-colors cursor-pointer shrink-0"
                  >
                    {copiedHash ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--ok)]" aria-hidden="true" />
                        <span className="text-[var(--ok)]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2.5 font-mono text-xs text-[var(--text)] [overflow-wrap:anywhere]">
                  {release.sha256}
                </p>
                {copyError && (
                  <p role="alert" className="mt-2 text-xs font-medium text-[var(--danger)]">
                    {copyError}
                  </p>
                )}
              </div>
            </details>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-[var(--text)]">What&apos;s included in v{release.version}</h3>
              <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {release.changelog.map((line) => (
                  <li key={line} className="flex items-start gap-2 text-sm text-[var(--muted)]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ok)]" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Info Bar: Browser Portal & Update Manifest */}
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="lk-card p-5 bg-[var(--bg-subtle)]/55">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <Smartphone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Need PC or iPhone access?</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                No installer needed. Open <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-[var(--border)]">http://&lt;ip&gt;:5331</code> in any browser on the same Wi-Fi or Hotspot and enter the 4-digit PIN shown inside LowkeySend.
              </p>
            </div>

            <div className="lk-card p-5 bg-[var(--bg-subtle)]/55">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <FileCode2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>Update Manifest (v1.1+ ready)</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                In-app update checks read{' '}
                <a
                  href="/version.json"
                  className="font-mono text-xs text-[var(--accent)] underline underline-offset-2"
                >
                  /version.json
                </a>{' '}
                (or live API <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-[var(--border)]">/api/version</code>) so future releases notify cleanly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sideload Guide */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-16 sm:py-20">
        <div className="lk-container">
          <Reveal>
            <div className="max-w-[58ch]">
              <h2 className="text-2xl font-bold sm:text-3xl">How to install the APK on Android</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Installing outside an app store takes under 30 seconds and only needs one permission toggle.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SIDELOAD_STEPS.map((step) => (
              <div key={step.number} className="lk-card h-full p-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-chip)] bg-[var(--accent-soft)] text-sm font-bold text-[var(--accent)] tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-3.5 text-base font-bold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Release History */}
      <section className="bg-white py-16 sm:py-20">
        <div className="lk-container">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-2xl font-bold">Release History</h2>
          </div>

          <div className="mt-6 space-y-4">
            {releases.map((rel) => (
              <article key={rel.version} className="lk-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg font-bold">v{rel.version}</h3>
                    {rel.isLatest && (
                      <span className="lk-chip bg-[var(--ok-soft)] text-[var(--ok)]">Current</span>
                    )}
                    {rel.mandatory && (
                      <span className="lk-chip bg-[var(--warn-soft)] text-[var(--warn)]">Mandatory</span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--muted)] tabular-nums">
                    {formatDate(rel.releasedAt)} · {formatBytes(rel.sizeBytes)}
                  </p>
                </div>
                <ul className="mt-3 space-y-1.5 text-sm text-[var(--muted)] list-disc pl-5">
                  {rel.changelog.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <hr className="my-16 border-[var(--border)]" />

          {/* User Reviews & Recommendations */}
          <ReviewsSection appVersion={release.version} />
        </div>
      </section>
    </div>
  );
}
