import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  Eye,
  EyeOff,
  History,
  KeyRound,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  Plus,
  Shield,
  Star,
  Trash2,
} from 'lucide-react';
import type {
  AdminAuditLog,
  AdminOverview,
  ContactMessage,
  ReleaseInfo,
  ReviewItem,
} from '../lib/api';
import {
  createAdminRelease,
  deleteAdminMessage,
  deleteAdminRelease,
  deleteAdminReview,
  fetchAdminAuditLogs,
  fetchAdminMessages,
  fetchAdminOverview,
  fetchAdminReleases,
  fetchAdminReviews,
  setAdminLatestRelease,
  updateAdminMessageStatus,
  updateAdminReviewStatus,
} from '../lib/api';
import { formatBytes, formatDate } from '../lib/format';
import { usePageMeta } from '../lib/seo';

const SESSION_KEY = 'lowkeysend_admin_token';

type AdminTab = 'reviews' | 'releases' | 'messages' | 'audit';

export function AdminPage({ onReleaseUpdated }: { onReleaseUpdated: () => void }) {
  usePageMeta(
    'Admin — LowkeySend',
    'Protected moderation and release management console for LowkeySend.',
    { noIndex: true }
  );

  const [token, setToken] = useState<string>(() => sessionStorage.getItem(SESSION_KEY) || '');
  const [tokenInput, setTokenInput] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(false);

  const [tab, setTab] = useState<AdminTab>('reviews');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [releases, setReleases] = useState<ReleaseInfo[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  // Release creation form
  const [newVersion, setNewVersion] = useState('');
  const [newVersionCode, setNewVersionCode] = useState('2');
  const [newApkUrl, setNewApkUrl] = useState('/downloads/LowkeySend-v1.1.0-arm64.apk');
  const [newMirrorUrl, setNewMirrorUrl] = useState('');
  const [newFilename, setNewFilename] = useState('LowkeySend-v1.1.0-arm64.apk');
  const [newSizeBytes, setNewSizeBytes] = useState('');
  const [newSha256, setNewSha256] = useState('');
  const [newReleasedAt, setNewReleasedAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [newChangelog, setNewChangelog] = useState('');
  const [newMandatory, setNewMandatory] = useState(false);
  const [newIsLatest, setNewIsLatest] = useState(true);
  const [savingRelease, setSavingRelease] = useState(false);

  const loadAll = useCallback(async (activeToken: string) => {
    const [ov, rev, rel, msg, logs] = await Promise.all([
      fetchAdminOverview(activeToken),
      fetchAdminReviews(activeToken, 'all'),
      fetchAdminReleases(activeToken),
      fetchAdminMessages(activeToken),
      fetchAdminAuditLogs(activeToken),
    ]);
    setOverview(ov);
    setReviews(rev.reviews);
    setReleases(rel.releases);
    setMessages(msg.messages);
    setAuditLogs(logs.logs);
  }, []);

  useEffect(() => {
    if (!token) return;
    setCheckingAuth(true);
    loadAll(token)
      .then(() => setAuthError(null))
      .catch((err) => {
        setAuthError(err instanceof Error ? err.message : 'Invalid token.');
        sessionStorage.removeItem(SESSION_KEY);
        setToken('');
      })
      .finally(() => setCheckingAuth(false));
  }, [token, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tokenInput.trim();
    if (!cleaned) {
      setAuthError('Enter your ADMIN_TOKEN from backend/.env.');
      return;
    }
    setAuthError(null);
    setCheckingAuth(true);
    try {
      await loadAll(cleaned);
      sessionStorage.setItem(SESSION_KEY, cleaned);
      setToken(cleaned);
      setTokenInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setToken('');
    setOverview(null);
    setReviews([]);
    setReleases([]);
    setMessages([]);
    setAuditLogs([]);
    setNotice(null);
  };

  const flash = (kind: 'ok' | 'error', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 3500);
  };

  const toggleReviewStatus = async (item: ReviewItem) => {
    const next = item.status === 'visible' ? 'hidden' : 'visible';
    try {
      await updateAdminReviewStatus(token, item.id, next);
      await loadAll(token);
      flash('ok', `Post #${item.id} is now ${next}.`);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDeleteReview = async (item: ReviewItem) => {
    if (!window.confirm(`Permanently delete post by "${item.author}"?`)) return;
    try {
      await deleteAdminReview(token, item.id);
      await loadAll(token);
      flash('ok', `Post #${item.id} deleted permanently.`);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCreateRelease = async (e: React.FormEvent) => {
    e.preventDefault();
    const changelogLines = newChangelog
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (changelogLines.length === 0) {
      flash('error', 'Add at least one changelog line.');
      return;
    }
    setSavingRelease(true);
    try {
      await createAdminRelease(token, {
        version: newVersion.trim(),
        versionCode: Number(newVersionCode),
        minAndroid: 'Android 8.0+',
        abi: 'arm64-v8a',
        apkUrl: newApkUrl.trim(),
        mirrorUrl: newMirrorUrl.trim() || null,
        apkFilename: newFilename.trim(),
        sizeBytes: Number(newSizeBytes),
        sha256: newSha256.trim().toUpperCase(),
        releasedAt: newReleasedAt,
        mandatory: newMandatory,
        isLatest: newIsLatest,
        changelog: changelogLines,
      });
      await loadAll(token);
      onReleaseUpdated();
      setNewVersion('');
      setNewSizeBytes('');
      setNewSha256('');
      setNewChangelog('');
      flash('ok', 'Release published cleanly.');
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Could not publish release.');
    } finally {
      setSavingRelease(false);
    }
  };

  const handlePromoteRelease = async (rel: ReleaseInfo) => {
    if (!rel.id) return;
    try {
      await setAdminLatestRelease(token, rel.id);
      await loadAll(token);
      onReleaseUpdated();
      flash('ok', `v${rel.version} is now the latest download.`);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Could not promote release.');
    }
  };

  const handleDeleteRelease = async (rel: ReleaseInfo) => {
    if (!rel.id) return;
    if (!window.confirm(`Delete release v${rel.version}?`)) return;
    try {
      await deleteAdminRelease(token, rel.id);
      await loadAll(token);
      flash('ok', `Release v${rel.version} removed.`);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Could not delete release.');
    }
  };

  const toggleMessageStatus = async (msg: ContactMessage) => {
    const next = msg.status === 'open' ? 'archived' : 'open';
    try {
      await updateAdminMessageStatus(token, msg.id, next);
      await loadAll(token);
      flash('ok', `Message #${msg.id} marked ${next}.`);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Could not update message.');
    }
  };

  const handleDeleteMessage = async (msg: ContactMessage) => {
    if (!window.confirm(`Delete message from "${msg.name}"?`)) return;
    try {
      await deleteAdminMessage(token, msg.id);
      await loadAll(token);
      flash('ok', `Message #${msg.id} deleted.`);
    } catch (err) {
      flash('error', err instanceof Error ? err.message : 'Could not delete message.');
    }
  };

  if (!token) {
    return (
      <div className="bg-[var(--bg-subtle)] py-16 sm:py-24">
        <div className="lk-container max-w-md">
          <form onSubmit={handleLogin} className="lk-card p-7 shadow-[var(--shadow-subtle)]">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent-soft)] text-[var(--accent)]">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold">Admin Console</h1>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Enter your <code className="font-mono text-xs">ADMIN_TOKEN</code> from <code className="font-mono text-xs">backend/.env</code> to moderate reviews, publish updates, and view messages.
            </p>

            <div className="mt-6">
              <label htmlFor="admin-token" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                Admin Token
              </label>
              <div className="relative">
                <input
                  id="admin-token"
                  type={showToken ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Paste admin token"
                  className="lk-input !pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((prev) => !prev)}
                  aria-label={showToken ? 'Hide token' : 'Show token'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-[var(--radius-control)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{authError}</span>
              </div>
            )}

            <button type="submit" disabled={checkingAuth} className="lk-btn-primary mt-5 w-full">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>{checkingAuth ? 'Verifying...' : 'Sign In'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const visibleFilteredReviews = reviews.filter((r) =>
    reviewFilter === 'all' ? true : r.status === reviewFilter
  );

  return (
    <div className="bg-[var(--bg-subtle)] py-10 sm:py-14 min-h-[75vh]">
      <div className="lk-container">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              Protected Admin
            </span>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">LowkeySend Console</h1>
          </div>
          <button type="button" onClick={handleLogout} className="lk-btn-secondary !min-h-[40px] !px-4 !text-sm">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Overview Metrics */}
        {overview && (
          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="lk-card p-5">
              <p className="text-xs font-semibold text-[var(--muted)]">APK Downloads</p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums">{overview.totalDownloads}</p>
            </div>
            <div className="lk-card p-5">
              <p className="text-xs font-semibold text-[var(--muted)]">Visible / Hidden Posts</p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums">
                {overview.visibleReviews} <span className="text-sm font-medium text-[var(--muted)]">/ {overview.hiddenReviews}</span>
              </p>
            </div>
            <div className="lk-card p-5">
              <p className="text-xs font-semibold text-[var(--muted)]">Average Rating</p>
              <p className="mt-1.5 flex items-center gap-1.5 text-2xl font-bold tabular-nums">
                <Star className="h-5 w-5 fill-[#E2A35B] text-[#C8842E]" aria-hidden="true" />
                {overview.avgRating !== null ? overview.avgRating.toFixed(1) : '—'}
              </p>
            </div>
            <div className="lk-card p-5">
              <p className="text-xs font-semibold text-[var(--muted)]">Latest / Open Inbox</p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums">
                v{overview.latestVersion} <span className="text-sm font-medium text-[var(--muted)]">· {overview.openMessages} msg</span>
              </p>
            </div>
          </div>
        )}

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 flex items-center gap-2 rounded-[var(--radius-control)] px-4 py-3 text-sm font-medium ${
              notice.kind === 'ok'
                ? 'bg-[var(--ok-soft)] text-[var(--ok)]'
                : 'bg-[var(--danger-soft)] text-[var(--danger)]'
            }`}
          >
            {notice.kind === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
          {(
            [
              { id: 'reviews', label: `Reviews (${reviews.length})`, icon: MessageSquare },
              { id: 'releases', label: `Releases (${releases.length})`, icon: Package },
              { id: 'messages', label: `Messages (${messages.length})`, icon: Mail },
              { id: 'audit', label: `Audit Log (${auditLogs.length})`, icon: History },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-control)] px-4 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-white'
                    : 'border border-[var(--border)] bg-white text-[var(--text)] hover:bg-[var(--surface-alt)]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Reviews Moderation Tab */}
        {tab === 'reviews' && (
          <div className="mt-6">
            <div className="mb-4 flex flex-wrap gap-2">
              {(['all', 'visible', 'hidden'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setReviewFilter(status)}
                  className={`min-h-[34px] rounded-[var(--radius-chip)] px-3 text-xs font-semibold capitalize cursor-pointer ${
                    reviewFilter === status
                      ? 'bg-[var(--text)] text-white'
                      : 'border border-[var(--border)] bg-white text-[var(--muted)] hover:bg-[var(--surface-alt)]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>

            {visibleFilteredReviews.length === 0 ? (
              <div className="lk-card p-8 text-center text-sm text-[var(--muted)]">
                No {reviewFilter === 'all' ? '' : `${reviewFilter} `}reviews yet.
              </div>
            ) : (
              <div className="space-y-3">
                {visibleFilteredReviews.map((item) => (
                  <article
                    key={item.id}
                    className={`lk-card p-5 ${item.status === 'hidden' ? 'opacity-75 bg-[var(--surface-alt)]/40' : ''}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[var(--text)]">{item.author}</span>
                          <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)] capitalize">
                            {item.category}
                          </span>
                          <span
                            className={`lk-chip ${
                              item.status === 'visible'
                                ? 'bg-[var(--ok-soft)] text-[var(--ok)]'
                                : 'bg-[var(--warn-soft)] text-[var(--warn)]'
                            }`}
                          >
                            {item.status}
                          </span>
                          {item.rating !== null && (
                            <span className="text-xs font-semibold text-[var(--text)] tabular-nums">
                              {item.rating}★
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[var(--muted)]">
                          #{item.id} · {formatDate(item.createdAt)} · v{item.appVersion}
                          {item.deviceModel ? ` · ${item.deviceModel}` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleReviewStatus(item)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-chip)] border border-[var(--border)] bg-white px-3 text-xs font-semibold text-[var(--text)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          {item.status === 'visible' ? (
                            <>
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Hide</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Unhide</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(item)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-chip)] border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3 text-xs font-semibold text-[var(--danger)] hover:brightness-95 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text)]/90 whitespace-pre-line">
                      {item.message}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Releases Manager Tab */}
        {tab === 'releases' && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleCreateRelease} className="lk-card p-6 lg:col-span-5 space-y-3.5 self-start">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <h2 className="text-lg font-bold">Publish New Release</h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rel-version" className="block text-xs font-semibold text-[var(--muted)] mb-1">Version *</label>
                  <input id="rel-version" required placeholder="1.1.0" value={newVersion} onChange={(e) => setNewVersion(e.target.value)} className="lk-input" />
                </div>
                <div>
                  <label htmlFor="rel-code" className="block text-xs font-semibold text-[var(--muted)] mb-1">Version Code *</label>
                  <input id="rel-code" type="number" min="1" required value={newVersionCode} onChange={(e) => setNewVersionCode(e.target.value)} className="lk-input" />
                </div>
              </div>

              <div>
                <label htmlFor="rel-filename" className="block text-xs font-semibold text-[var(--muted)] mb-1">APK Filename *</label>
                <input id="rel-filename" required value={newFilename} onChange={(e) => setNewFilename(e.target.value)} className="lk-input font-mono text-xs" />
              </div>

              <div>
                <label htmlFor="rel-url" className="block text-xs font-semibold text-[var(--muted)] mb-1">Primary APK URL *</label>
                <input id="rel-url" required value={newApkUrl} onChange={(e) => setNewApkUrl(e.target.value)} className="lk-input font-mono text-xs" />
              </div>

              <div>
                <label htmlFor="rel-mirror" className="block text-xs font-semibold text-[var(--muted)] mb-1">Mirror URL (optional GitHub Release)</label>
                <input id="rel-mirror" placeholder="https://github.com/..." value={newMirrorUrl} onChange={(e) => setNewMirrorUrl(e.target.value)} className="lk-input font-mono text-xs" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rel-size" className="block text-xs font-semibold text-[var(--muted)] mb-1">Size (bytes) *</label>
                  <input id="rel-size" type="number" min="1" required value={newSizeBytes} onChange={(e) => setNewSizeBytes(e.target.value)} className="lk-input" />
                </div>
                <div>
                  <label htmlFor="rel-date" className="block text-xs font-semibold text-[var(--muted)] mb-1">Release Date *</label>
                  <input id="rel-date" type="date" required value={newReleasedAt} onChange={(e) => setNewReleasedAt(e.target.value)} className="lk-input" />
                </div>
              </div>

              <div>
                <label htmlFor="rel-sha" className="block text-xs font-semibold text-[var(--muted)] mb-1">SHA-256 (64 hex chars) *</label>
                <input id="rel-sha" required value={newSha256} onChange={(e) => setNewSha256(e.target.value)} className="lk-input font-mono text-xs" />
              </div>

              <div>
                <label htmlFor="rel-changelog" className="block text-xs font-semibold text-[var(--muted)] mb-1">Changelog (one line per item) *</label>
                <textarea id="rel-changelog" rows={3} required value={newChangelog} onChange={(e) => setNewChangelog(e.target.value)} placeholder="Added in-app update checker&#10;Improved hotspot stability" className="lk-input !min-h-[84px]" />
              </div>

              <div className="flex flex-wrap gap-4 text-sm">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={newIsLatest} onChange={(e) => setNewIsLatest(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
                  <span>Set as latest</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={newMandatory} onChange={(e) => setNewMandatory(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
                  <span>Mandatory update</span>
                </label>
              </div>

              <button type="submit" disabled={savingRelease} className="lk-btn-primary w-full">
                {savingRelease ? 'Publishing...' : 'Publish Release'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {releases.map((rel) => (
                <article key={rel.version} className="lk-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold">v{rel.version}</h3>
                        <span className="text-xs font-mono text-[var(--muted)]">code {rel.versionCode}</span>
                        {rel.isLatest && <span className="lk-chip bg-[var(--ok-soft)] text-[var(--ok)]">Latest</span>}
                      </div>
                      <p className="mt-1 text-xs text-[var(--muted)] tabular-nums">
                        {formatDate(rel.releasedAt)} · {formatBytes(rel.sizeBytes)}
                      </p>
                      <p className="mt-1.5 text-xs font-mono text-[var(--text)] [overflow-wrap:anywhere]">
                        Primary: {rel.apkUrl}
                      </p>
                      {rel.mirrorUrl && (
                        <p className="text-xs font-mono text-[var(--muted)] [overflow-wrap:anywhere]">
                          Mirror: {rel.mirrorUrl}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {!rel.isLatest && (
                        <>
                          <button
                            type="button"
                            onClick={() => handlePromoteRelease(rel)}
                            className="min-h-[34px] rounded-[var(--radius-chip)] bg-[var(--accent-soft)] px-3 text-xs font-semibold text-[var(--accent)] cursor-pointer"
                          >
                            Set Latest
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRelease(rel)}
                            className="min-h-[34px] rounded-[var(--radius-chip)] bg-[var(--danger-soft)] px-3 text-xs font-semibold text-[var(--danger)] cursor-pointer"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Messages Inbox Tab */}
        {tab === 'messages' && (
          <div className="mt-6 space-y-3">
            {messages.length === 0 ? (
              <div className="lk-card p-8 text-center text-sm text-[var(--muted)]">No contact messages yet.</div>
            ) : (
              messages.map((msg) => (
                <article key={msg.id} className="lk-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold">{msg.subject}</h3>
                        <span className={`lk-chip ${msg.status === 'open' ? 'bg-[var(--ok-soft)] text-[var(--ok)]' : 'bg-[var(--surface-alt)] text-[var(--muted)]'}`}>
                          {msg.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {msg.name} (
                        <a
                          href={`mailto:${msg.email}`}
                          className="text-[var(--accent)] hover:underline underline-offset-2 [overflow-wrap:anywhere]"
                        >
                          {msg.email}
                        </a>
                        ) · {formatDate(msg.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleMessageStatus(msg)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius-chip)] border border-[var(--border)] bg-white px-3 text-xs font-semibold text-[var(--text)] cursor-pointer"
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{msg.status === 'open' ? 'Archive' : 'Reopen'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius-chip)] bg-[var(--danger-soft)] px-3 text-xs font-semibold text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text)]/90 whitespace-pre-line">{msg.message}</p>
                </article>
              ))
            )}
          </div>
        )}
        {/* Audit Log Tab */}
        {tab === 'audit' && (
          <div className="mt-6 space-y-2.5">
            {auditLogs.length === 0 ? (
              <div className="lk-card p-8 text-center text-sm text-[var(--muted)]">No admin actions logged yet.</div>
            ) : (
              auditLogs.map((entry) => (
                <div key={entry.id} className="lk-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)] font-mono text-[11px]">
                      {entry.action}
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      {entry.targetType}
                      {entry.targetId !== null ? ` #${entry.targetId}` : ''}
                    </span>
                    {entry.details && (
                      <code className="font-mono text-[11px] text-[var(--muted)] [overflow-wrap:anywhere]">
                        {JSON.stringify(entry.details)}
                      </code>
                    )}
                  </div>
                  <span className="text-xs text-[var(--muted)] font-mono tabular-nums">
                    {entry.createdAt}{entry.ipHash ? ` · ip:${entry.ipHash}` : ''}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
