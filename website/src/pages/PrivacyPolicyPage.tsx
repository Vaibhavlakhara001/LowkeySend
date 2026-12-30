import { usePageMeta } from '../lib/seo';

export function PrivacyPolicyPage() {
  usePageMeta(
    'Privacy Policy — LowkeySend',
    'How LowkeySend handles privacy: offline local transfers with zero cloud uploads, no accounts, and minimal website feedback storage.'
  );

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="lk-container max-w-3xl">
        <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">Legal</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">Last updated: December 30, 2026</p>

        <div className="mt-8 space-y-8 text-[0.95rem] leading-relaxed text-[var(--text)]/90">
          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">1. LowkeySend Android App</h2>
            <p className="mt-2 text-[var(--muted)]">
              LowkeySend is designed to operate entirely offline on your local network. Files, photos, videos, folders, and APKs transferred through LowkeySend move directly between your devices over Wi-Fi or a private local hotspot. We do not collect, upload, read, or store your transferred files on any external server.
            </p>
            <p className="mt-2 text-[var(--muted)]">
              App preferences (such as your device nickname, save folder path, theme mode, and transfer toggles) are stored locally on your device using Android SharedPreferences.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">2. Device Permissions</h2>
            <p className="mt-2 text-[var(--muted)]">
              The Android app requests permissions solely for local transfer features: camera access for scanning QR pairing codes, local Wi-Fi/location permissions required by Android for hotspot discovery, and storage access to read selected files and save received items.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">3. This Website</h2>
            <ul className="mt-2 space-y-2 text-[var(--muted)] list-disc pl-5">
              <li>
                <strong className="text-[var(--text)]">Anonymous download counts:</strong> When you click the APK download button, we record the release version and source (<code className="font-mono text-xs">primary</code> or <code className="font-mono text-xs">mirror</code>) without storing your IP address or personal identity.
              </li>
              <li>
                <strong className="text-[var(--text)]">Reviews &amp; recommendations:</strong> Information you voluntarily post (name, optional device model, category, rating, message) is displayed publicly on the Downloads page. Administrators may hide or delete spam or abusive submissions.
              </li>
              <li>
                <strong className="text-[var(--text)]">Contact form:</strong> Name, email, subject, and message are stored solely so we can respond to your inquiry.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">4. No Advertising or Tracking</h2>
            <p className="mt-2 text-[var(--muted)]">
              LowkeySend does not sell data, display third-party ads, or embed cross-site advertising trackers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-[var(--text)]">5. Updates &amp; Contact</h2>
            <p className="mt-2 text-[var(--muted)]">
              We may update this policy when new features or platforms launch. Questions or deletion requests for a posted review or contact message can be sent via our Contact page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
