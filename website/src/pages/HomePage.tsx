import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Laptop,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  TabletSmartphone,
} from 'lucide-react';
import type { ReleaseInfo } from '../lib/api';
import { formatBytes } from '../lib/format';
import { usePageMeta } from '../lib/seo';
import {
  CORE_FEATURES,
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  SUPPORTED_PLATFORMS,
} from '../data/siteContent';
import { DownloadButton } from '../components/DownloadButton';
import { FeatureIcon, type FeatureIconName } from '../components/FeatureIcon';
import { TwoPhoneIllustration } from '../components/TwoPhoneIllustration';
import { FaqAccordion } from '../components/FaqAccordion';
import { Reveal } from '../components/Reveal';

const PLATFORM_ICONS = [Smartphone, Laptop, TabletSmartphone];

export function HomePage({ release }: { release: ReleaseInfo }) {
  usePageMeta(
    'LowkeySend — Share Files. Simply. Locally.',
    'Offline, original-quality wireless file sharing for Android, PC, and iPhone browsers. Transfer photos, videos, folders, and APKs over local Wi-Fi with zero internet.'
  );

  return (
    <div>
      {/* Hero */}
      <section className="bg-white pt-14 pb-16 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
        <div className="lk-container">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <div className="lk-animate-in inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)]">
                <span className="h-2 w-2 rounded-full bg-[var(--ok)]" aria-hidden="true" />
                <span>v{release.version} Available · Direct Android APK</span>
              </div>

              <h1 className="lk-animate-in lk-delay-1 mt-6 text-4xl font-extrabold tracking-tight text-[var(--text)] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
                Share Files.{' '}
                <span className="text-[var(--accent)]">Simply. Locally.</span>
              </h1>

              <p className="lk-animate-in lk-delay-2 mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-lg max-w-[54ch]">
                Send full-resolution photos, 4K videos, folders, and installed APKs straight across your local Wi-Fi or Auto-Hotspot. Zero internet. Zero compression. Zero cloud accounts.
              </p>

              <div className="lk-animate-in lk-delay-3 mt-8 flex flex-wrap items-start gap-3">
                <DownloadButton
                  release={release}
                  size="lg"
                  label={`Download App — v${release.version}`}
                  showMirror
                />
                <Link to="/how-it-works" className="lk-btn-secondary !min-h-[52px] !px-6 !text-base">
                  <span>How It Works</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <dl className="lk-animate-in lk-delay-3 mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[var(--muted)]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--ok)]" aria-hidden="true" />
                  <dt className="sr-only">Package size</dt>
                  <dd className="tabular-nums">{formatBytes(release.sizeBytes)} · {release.abi}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[var(--ok)]" aria-hidden="true" />
                  <dt className="sr-only">Privacy guarantee</dt>
                  <dd>No ads · No tracking</dd>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[var(--ok)]" aria-hidden="true" />
                  <dt className="sr-only">Compatibility</dt>
                  <dd>{release.minAndroid}</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5 lk-animate-in lk-delay-2">
              <TwoPhoneIllustration className="mx-auto max-w-[420px] lg:max-w-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Product Features */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-16 sm:py-24">
        <div className="lk-container">
          <Reveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[58ch]">
                <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">Features</span>
                <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                  Built for fast, private sharing
                </h2>
                <p className="mt-2.5 text-base text-[var(--muted)]">
                  Everything you need to move large files cleanly without waiting on slow uploads or messaging apps that shrink quality.
                </p>
              </div>
              <Link
                to="/features"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] shrink-0"
              >
                <span>Explore all features</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_FEATURES.map((feature, index) => (
              <Reveal key={feature.id} delayMs={(index % 3) * 60}>
                <article className="lk-card lk-card-hover h-full p-6">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--accent)]">
                    <FeatureIcon name={feature.icon as FeatureIconName} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {feature.summary}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How Local Network Sharing Works */}
      <section className="bg-white py-16 sm:py-24">
        <div className="lk-container">
          <Reveal>
            <div className="max-w-[58ch]">
              <span className="lk-chip bg-[var(--ok-soft)] text-[var(--ok)]">How It Works</span>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                Local network transfer in four simple steps
              </h2>
              <p className="mt-2.5 text-base text-[var(--muted)]">
                Your files travel directly from device to device over Wi-Fi or LowkeySend&apos;s private Auto-Hotspot.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((item, idx) => (
              <Reveal key={item.step} delayMs={idx * 60}>
                <div className="lk-card h-full p-6 bg-[var(--bg-subtle)]/55">
                  <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2.5 text-base font-bold leading-snug">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {item.description}
                  </p>
                  <p className="mt-4 text-xs font-medium text-[var(--text)]/75 font-mono">
                    {item.meta}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-8">
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
            >
              <span>See Browser Portal &amp; QR walkthrough</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Supported Platforms */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-subtle)] py-16 sm:py-24">
        <div className="lk-container">
          <Reveal>
            <div className="text-center max-w-[56ch] mx-auto">
              <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">Platforms</span>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                Works across phones and computers
              </h2>
              <p className="mt-2.5 text-base text-[var(--muted)]">
                Native Android performance paired with a built-in Browser Portal so nobody gets left out.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SUPPORTED_PLATFORMS.map((platform, idx) => {
              const Icon = PLATFORM_ICONS[idx];
              return (
                <Reveal key={platform.name} delayMs={idx * 60}>
                  <article className="lk-card h-full p-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-[var(--ok-soft)] text-[var(--ok)]">
                        <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">
                        {platform.status}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold">{platform.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                      {platform.details}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Preview + Reviews CTA */}
      <section className="bg-white py-16 sm:py-24">
        <div className="lk-container">
          <Reveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">FAQ</span>
                <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Common questions</h2>
              </div>
              <Link
                to="/faq"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                <span>View all FAQs</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-8">
            <FaqAccordion items={FAQ_ITEMS.slice(0, 4)} />
          </div>

          <Reveal className="mt-14">
            <div className="lk-card flex flex-col items-start justify-between gap-6 bg-[var(--il-bg)] border-[var(--border)] p-8 sm:p-10 md:flex-row md:items-center">
              <div className="max-w-[54ch]">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  Ready to try v{release.version}?
                </span>
                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                  Download free — no store fees, no sign-up
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  Get the verified Android APK, check the SHA-256 fingerprint, or leave a review and suggest features for v1.1.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <DownloadButton release={release} label="Download APK" />
                <Link to="/downloads#reviews" className="lk-btn-secondary">
                  Reviews &amp; Ideas
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
