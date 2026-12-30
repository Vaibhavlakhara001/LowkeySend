import { useState } from 'react';
import { AlertCircle, Check, Download, ExternalLink } from 'lucide-react';
import type { ReleaseInfo } from '../lib/api';
import { trackDownload } from '../lib/api';
import { formatBytes, triggerDirectDownload } from '../lib/format';

export function DownloadButton({
  release,
  label,
  size = 'md',
  showMirror = false,
  className = '',
}: {
  release: ReleaseInfo;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showMirror?: boolean;
  className?: string;
}) {
  const [started, setStarted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePrimary = () => {
    setError(null);
    if (!release.apkUrl) {
      setError('Download link is temporarily unavailable. Please try again shortly.');
      return;
    }
    try {
      triggerDirectDownload(release.apkUrl, release.apkFilename);
      trackDownload(release.version, 'primary');
      setStarted(true);
      window.setTimeout(() => setStarted(false), 3200);
    } catch {
      setError('Could not start download. Please check your browser settings and retry.');
    }
  };

  const handleMirror = () => {
    if (!release.mirrorUrl) return;
    trackDownload(release.version, 'mirror');
  };

  const sizeClass =
    size === 'sm'
      ? '!min-h-[40px] !px-4 !py-2 !text-sm'
      : size === 'lg'
        ? '!min-h-[52px] !px-7 !py-3 !text-base'
        : '';

  return (
    <div className={`inline-flex flex-col items-start gap-2 max-w-full ${className}`}>
      <button
        type="button"
        onClick={handlePrimary}
        className={`lk-btn-primary max-w-full ${sizeClass}`}
        aria-live="polite"
      >
        {started ? (
          <>
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Downloading APK ({formatBytes(release.sizeBytes)})</span>
          </>
        ) : (
          <>
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{label ?? `Download v${release.version} APK`}</span>
          </>
        )}
      </button>

      {error && (
        <p role="alert" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--danger)]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}

      {showMirror && release.mirrorUrl && (
        <a
          href={release.mirrorUrl}
          onClick={handleMirror}
          download={release.apkFilename}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Mirror download ({release.apkFilename})</span>
        </a>
      )}
    </div>
  );
}
