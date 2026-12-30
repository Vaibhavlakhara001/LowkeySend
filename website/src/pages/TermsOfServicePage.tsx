import { usePageMeta } from '../lib/seo';

export function TermsOfServicePage() {
  usePageMeta(
    'Terms of Service — LowkeySend',
    'Terms of Service covering use of the LowkeySend Android app, direct APK downloads, and community reviews.'
  );

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="lk-container max-w-3xl">
        <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">Legal</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Terms of Service</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Last updated: December 30, 2026</p>

        <div className="mt-8 space-y-8 text-[0.95rem] leading-relaxed text-[var(--text)]/90">
          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">1. Acceptance of Terms</h2>
            <p className="mt-2 text-[var(--muted)]">
              By downloading or using LowkeySend and this website, you agree to these terms. If you disagree, please do not use the software or site.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">2. Direct APK Distribution</h2>
            <p className="mt-2 text-[var(--muted)]">
              LowkeySend Android APKs are provided free of charge directly through this website. Always download from this official source and verify the published SHA-256 checksum when possible.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">3. Acceptable Use</h2>
            <p className="mt-2 text-[var(--muted)]">
              You are solely responsible for the files and applications you share using LowkeySend. Only transfer content you own or have permission to share, and do not use the Browser Portal or local discovery on untrusted public networks without caution.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">4. Community Reviews &amp; Feedback</h2>
            <p className="mt-2 text-[var(--muted)]">
              Posts submitted to the Reviews &amp; Recommendations section appear immediately. Please avoid spam, personal attacks, unlawful content, or sharing sensitive private information. We reserve the right to hide or delete any post at any time.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">5. Disclaimer</h2>
            <p className="mt-2 text-[var(--muted)]">
              LowkeySend is provided &ldquo;as is&rdquo; without warranties of any kind. Always keep backups of critical data before deleting originals from a sending device.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
