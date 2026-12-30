import { Link } from 'react-router-dom';
import { ArrowRight, Globe, QrCode, ShieldCheck, Wifi } from 'lucide-react';
import type { ReleaseInfo } from '../lib/api';
import { usePageMeta } from '../lib/seo';
import { HOW_IT_WORKS_STEPS } from '../data/siteContent';
import { DownloadButton } from '../components/DownloadButton';
import { TwoPhoneIllustration } from '../components/TwoPhoneIllustration';
import { Reveal } from '../components/Reveal';

export function HowItWorksPage({ release }: { release: ReleaseInfo }) {
  usePageMeta(
    'How It Works — LowkeySend',
    'Learn how LowkeySend discovers nearby devices over UDP 5332, connects via 1-scan QR or Auto-Hotspot, and transfers original-quality files over local HTTP 5331.'
  );

  return (
    <div className="bg-white">
      <section className="pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="lk-container">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="lk-chip bg-[var(--ok-soft)] text-[var(--ok)]">How It Works</span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Direct local transfer, explained simply
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
                LowkeySend runs a lightweight private transfer engine right inside your phone. When devices share Wi-Fi or an Auto-Hotspot, files move straight between them without ever touching the internet.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <DownloadButton release={release} label={`Download v${release.version}`} />
                <Link to="/faq" className="lk-btn-secondary">
                  <span>Read FAQ</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <TwoPhoneIllustration className="mx-auto max-w-[460px]" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-16 sm:py-24">
        <div className="lk-container">
          <h2 className="text-2xl font-bold sm:text-3xl">Four steps from tap to saved</h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {HOW_IT_WORKS_STEPS.map((step, i) => (
              <Reveal key={step.step} delayMs={(i % 2) * 60}>
                <article className="lk-card h-full p-6">
                  <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                    STEP {step.step}
                  </span>
                  <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {step.description}
                  </p>
                  <p className="mt-4 inline-flex items-center rounded-[var(--radius-chip)] bg-[var(--bg-subtle)] px-2.5 py-1 font-mono text-xs text-[var(--text)]">
                    {step.meta}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-24">
        <div className="lk-container">
          <h2 className="text-2xl font-bold sm:text-3xl">Two ways to connect</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            <article className="lk-card p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Wifi className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold">Shared Wi-Fi</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                Both devices on the same home or office router discover each other automatically in seconds via UDP port <code className="font-mono text-xs">5332</code>.
              </p>
            </article>

            <article className="lk-card p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--ok-soft)] text-[var(--ok)]">
                <QrCode className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold">Auto-Hotspot + QR</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                No router around? LowkeySend launches a private local hotspot and displays a QR code for instant 1-scan pairing or iPhone Wi-Fi join.
              </p>
            </article>

            <article className="lk-card p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--accent)]">
                <Globe className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-bold">Browser Portal</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                Open <code className="font-mono text-xs">http://&lt;ip&gt;:5331</code> on PC, Mac, Linux, or iPhone and type the 4-digit PIN to send or download full-quality files.
              </p>
            </article>
          </div>

          <div className="mt-10 lk-card p-6 bg-[var(--il-bg)] flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold text-[var(--text)]">Built-in safety before every transfer</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Nothing saves silently. Incoming sessions prompt the receiver with the sender&apos;s name, matching 4-digit PIN, and checkboxes to pick exactly which files to accept.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
