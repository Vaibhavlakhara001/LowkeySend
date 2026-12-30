import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { usePageMeta } from '../lib/seo';
import { FAQ_ITEMS } from '../data/siteContent';
import { FaqAccordion } from '../components/FaqAccordion';

export function FaqPage() {
  usePageMeta(
    'FAQ — LowkeySend',
    'Answers to common questions about LowkeySend offline transfers, privacy, APK installation, Browser Portal, and future updates.'
  );

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(FAQ_ITEMS.map((item) => item.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [query, selectedCategory]);

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="lk-container max-w-4xl">
        <span className="lk-chip bg-[var(--accent-soft)] text-[var(--accent)]">FAQ</span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
          Frequently asked questions
        </h1>
        <p className="mt-3 text-base text-[var(--muted)] max-w-[60ch]">
          Quick answers about offline sharing, security, APK sideloading, and upcoming updates.
        </p>

        <div className="mt-8 space-y-4">
          <div className="relative">
            <label htmlFor="faq-search" className="sr-only">Search FAQs</label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
              aria-hidden="true"
            />
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (e.g. APK, PIN, iPhone, internet)..."
              className="lk-input !pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] rounded-[var(--radius-chip)] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-white'
                      : 'border border-[var(--border)] bg-white text-[var(--muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          {filtered.length > 0 ? (
            <FaqAccordion items={filtered} />
          ) : (
            <div className="lk-card p-8 text-center">
              <p className="text-sm font-semibold text-[var(--text)]">No matching questions</p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Try a different keyword or reach out on our Contact page.
              </p>
            </div>
          )}
        </div>

        <div className="mt-10 lk-card p-6 bg-[var(--bg-subtle)] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold">Still have a question?</h2>
            <p className="text-sm text-[var(--muted)]">Send us a message and we&apos;ll help out.</p>
          </div>
          <Link to="/contact" className="lk-btn-primary shrink-0">Contact Us</Link>
        </div>
      </div>
    </div>
  );
}
