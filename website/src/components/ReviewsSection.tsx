import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  Lightbulb,
  Loader2,
  MessageSquare,
  Star,
} from 'lucide-react';
import type { ReviewCategory, ReviewItem, ReviewSummary } from '../lib/api';
import { fetchReviews, submitReview } from '../lib/api';
import { formatDate } from '../lib/format';

const CATEGORY_META: Record<
  ReviewCategory,
  { label: string; bg: string; fg: string; icon: React.ComponentType<{ className?: string }> }
> = {
  review: {
    label: 'Review',
    bg: 'bg-[var(--ok-soft)]',
    fg: 'text-[var(--ok)]',
    icon: Star,
  },
  feature: {
    label: 'Feature Request',
    bg: 'bg-[var(--accent-soft)]',
    fg: 'text-[var(--accent)]',
    icon: Lightbulb,
  },
  bug: {
    label: 'Bug Report',
    bg: 'bg-[var(--warn-soft)]',
    fg: 'text-[var(--warn)]',
    icon: Bug,
  },
};

export function ReviewsSection({ appVersion }: { appVersion: string }) {
  const [filter, setFilter] = useState<'all' | ReviewCategory>('all');
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>({
    totalVisible: 0,
    reviewCount: 0,
    featureCount: 0,
    bugCount: 0,
    avgRating: null,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form state
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<ReviewCategory>('review');
  const [rating, setRating] = useState<number>(5);
  const [deviceModel, setDeviceModel] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const load = useCallback(async (selected: 'all' | ReviewCategory) => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchReviews(selected);
      setReviews(data.reviews);
      setSummary(data.summary);
    } catch {
      setLoadError('Community feedback service is offline right now. Start the backend API to post or browse live reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filter);
  }, [filter, load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (author.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (message.trim().length < 8) {
      setFormError('Please share at least a short sentence (8+ characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitReview({
        author: author.trim(),
        category,
        rating: category === 'review' ? rating : null,
        deviceModel: deviceModel.trim(),
        appVersion,
        message: message.trim(),
        website,
      });
      setAuthor('');
      setDeviceModel('');
      setMessage('');
      setRating(5);
      setFormSuccess('Thank you! Your post is now live for the community and upcoming releases.');
      await load(filter);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not post feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Community Feedback
          </span>
          <h2 id="reviews-heading" className="mt-3 text-2xl sm:text-3xl font-bold">
            Reviews &amp; Recommendations
          </h2>
          <p className="mt-1.5 text-sm text-[var(--muted)] max-w-[60ch]">
            Share how LowkeySend works on your device or suggest features for v1.1+. Posts appear immediately.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-2.5 text-sm shrink-0">
          <div className="flex items-center gap-1 font-semibold text-[var(--text)] tabular-nums">
            <Star className="h-4 w-4 fill-[#E2A35B] text-[#C8842E]" aria-hidden="true" />
            <span>{summary.avgRating !== null ? summary.avgRating.toFixed(1) : '—'}</span>
          </div>
          <span className="text-[var(--border-strong)]" aria-hidden="true">|</span>
          <span className="text-[var(--muted)] tabular-nums">
            {summary.totalVisible} {summary.totalVisible === 1 ? 'post' : 'posts'}
          </span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Submit Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lk-card p-6 lg:col-span-5 self-start"
          aria-label="Post a review or recommendation"
        >
          <h3 className="text-lg font-bold text-[var(--text)]">Share Feedback</h3>
          <p className="mt-1 text-xs text-[var(--muted)]">
            No account needed. Keep it respectful and helpful.
          </p>

          {/* Honeypot (hidden from real users) */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="review-website">Website</label>
            <input
              id="review-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="review-category" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                Type
              </label>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Feedback type">
                {(['review', 'feature', 'bug'] as ReviewCategory[]).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setCategory(cat)}
                      className={`min-h-[40px] rounded-[var(--radius-control)] border px-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border)] bg-white text-[var(--muted)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {cat === 'review' ? 'Review' : cat === 'feature' ? 'Feature' : 'Bug'}
                    </button>
                  );
                })}
              </div>
            </div>

            {category === 'review' && (
              <div>
                <span className="block text-sm font-medium text-[var(--text)] mb-1.5">Rating</span>
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      role="radio"
                      aria-checked={rating === num}
                      aria-label={`${num} star${num > 1 ? 's' : ''}`}
                      onClick={() => setRating(num)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-chip)] border border-[var(--border)] bg-white hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          num <= rating
                            ? 'fill-[#E2A35B] text-[#C8842E]'
                            : 'text-[var(--border-strong)]'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <label htmlFor="review-author" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                  Name <span className="text-[var(--danger)]">*</span>
                </label>
                <input
                  id="review-author"
                  type="text"
                  maxLength={60}
                  required
                  value={author}
                  onChange={(e) => {
                    setAuthor(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Your name"
                  className="lk-input"
                />
              </div>

              <div>
                <label htmlFor="review-device" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                  Device <span className="text-xs font-normal text-[var(--muted)]">(optional)</span>
                </label>
                <input
                  id="review-device"
                  type="text"
                  maxLength={60}
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  placeholder="e.g. Pixel 8, OnePlus 12"
                  className="lk-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="review-message" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                Message <span className="text-[var(--danger)]">*</span>
              </label>
              <textarea
                id="review-message"
                rows={4}
                maxLength={1000}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder={
                  category === 'feature'
                    ? 'Tell us what would make LowkeySend v1.1 even better...'
                    : category === 'bug'
                      ? 'Describe what happened and your Android version...'
                      : 'How was transfer speed, QR connect, or Browser Portal?'
                }
                className="lk-input !min-h-[108px] resize-y"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[var(--radius-control)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2 rounded-[var(--radius-control)] bg-[var(--ok-soft)] px-3.5 py-2.5 text-sm text-[var(--ok)]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formSuccess}</span>
              </div>
            )}

            <button type="submit" disabled={submitting} className="lk-btn-primary w-full">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Posting...</span>
                </>
              ) : (
                <span>Post Feedback</span>
              )}
            </button>
          </div>
        </form>

        {/* Feedback List */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 mb-4" role="tablist" aria-label="Filter community posts">
            {(
              [
                { key: 'all', label: `All (${summary.totalVisible})` },
                { key: 'review', label: `Reviews (${summary.reviewCount})` },
                { key: 'feature', label: `Features (${summary.featureCount})` },
                { key: 'bug', label: `Bugs (${summary.bugCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={`min-h-[36px] rounded-[var(--radius-chip)] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-white'
                      : 'border border-[var(--border)] bg-white text-[var(--muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="space-y-3" aria-busy="true" aria-label="Loading feedback">
              {[1, 2].map((n) => (
                <div key={n} className="lk-card p-5 animate-pulse">
                  <div className="h-4 w-32 rounded bg-[var(--surface-alt)]" />
                  <div className="mt-3 h-3 w-full rounded bg-[var(--surface-alt)]" />
                  <div className="mt-2 h-3 w-3/4 rounded bg-[var(--surface-alt)]" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="lk-card p-6 text-sm text-[var(--muted)]">
              <p className="font-semibold text-[var(--text)]">Live feedback unavailable</p>
              <p className="mt-1">{loadError}</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="lk-card p-8 text-center">
              <MessageSquare className="mx-auto h-7 w-7 text-[var(--muted)]/60" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-[var(--text)]">
                No {filter === 'all' ? 'posts' : `${filter} posts`} yet
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Be the first to share a review or suggest a feature for the next LowkeySend update.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((item) => {
                const meta = CATEGORY_META[item.category];
                const Icon = meta.icon;
                return (
                  <article key={item.id} className="lk-card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[var(--accent)]">
                          {item.author.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--text)]">
                            {item.author}
                          </p>
                          <p className="text-xs text-[var(--muted)]">
                            {formatDate(item.createdAt)}
                            {item.deviceModel ? ` · ${item.deviceModel}` : ''}
                            {` · v${item.appVersion}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.rating !== null && (
                          <span
                            className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--text)] tabular-nums"
                            aria-label={`${item.rating} out of 5 stars`}
                          >
                            <Star className="h-3.5 w-3.5 fill-[#E2A35B] text-[#C8842E]" aria-hidden="true" />
                            {item.rating}.0
                          </span>
                        )}
                        <span className={`lk-chip ${meta.bg} ${meta.fg}`}>
                          <Icon className="h-3 w-3" aria-hidden="true" />
                          {meta.label}
                        </span>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--text)]/90 whitespace-pre-line">
                      {item.message}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
