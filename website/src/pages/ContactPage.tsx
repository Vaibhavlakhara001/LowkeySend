import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Mail, MessageSquare, Phone } from 'lucide-react';
import { submitContactMessage } from '../lib/api';
import { usePageMeta } from '../lib/seo';

export function ContactPage() {
  usePageMeta(
    'Contact — LowkeySend',
    'Get in touch with the LowkeySend team for support, feedback, or partnership inquiries.'
  );

  const supportEmail = (import.meta.env.VITE_SUPPORT_EMAIL || '').trim();
  const supportPhone = (import.meta.env.VITE_SUPPORT_PHONE || '').trim();
  const telHref = supportPhone ? `tel:${supportPhone.replace(/[^\d+]/g, '')}` : '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please add a short subject line.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        website,
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="lk-container max-w-5xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">Contact</span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Get in touch
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
              Have a question about installing the APK, spotted a bug, or want to collaborate on LowkeySend? Drop a message here.
            </p>

            <div className="mt-8 space-y-4">
              <div className="lk-card p-5 bg-[var(--bg-subtle)]/60">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--text)]">
                  <MessageSquare className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Want to share a public review or idea?</span>
                </div>
                <p className="mt-1.5 text-sm text-[var(--muted)]">
                  Post directly on our community board so other users can see and benefit too.
                </p>
                <Link
                  to="/downloads#reviews"
                  className="mt-3 inline-block text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
                >
                  Go to Reviews &amp; Recommendations →
                </Link>
              </div>

              <div className="lk-card p-5 bg-[var(--bg-subtle)]/60">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--text)]">
                  <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Support response</span>
                </div>
                <p className="mt-1.5 text-sm text-[var(--muted)]">
                  Messages submitted via this form go straight to the LowkeySend admin inbox so we can review and follow up.
                </p>
                {supportEmail && (
                  <a
                    href={`mailto:${supportEmail}`}
                    className="mt-3 flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] [overflow-wrap:anywhere]"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{supportEmail}</span>
                  </a>
                )}
                {supportPhone && (
                  <a
                    href={telHref}
                    className="mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{supportPhone}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="lk-card p-6 sm:p-8">
              <h2 className="text-xl font-bold">Send a message</h2>

              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                      Name <span className="text-[var(--danger)]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Your name"
                      className="lk-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                      Email <span className="text-[var(--danger)]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={120}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="you@example.com"
                      className="lk-input"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                    Subject <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    maxLength={120}
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="e.g. Question about Auto-Hotspot"
                    className="lk-input"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--text)] mb-1.5">
                    Message <span className="text-[var(--danger)]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    maxLength={2000}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="How can we help?"
                    className="lk-input !min-h-[130px] resize-y"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-[var(--radius-control)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-2 rounded-[var(--radius-control)] bg-[var(--ok-soft)] px-3.5 py-2.5 text-sm text-[var(--ok)]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Message received! Thank you for reaching out to LowkeySend.</span>
                  </div>
                )}

                <button type="submit" disabled={submitting} className="lk-btn-primary w-full sm:w-auto">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <span>Send Message</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
