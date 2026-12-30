import { ChevronDown } from 'lucide-react';

export interface FaqEntry {
  category: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: readonly FaqEntry[] }) {
  return (
    <div className="divide-y divide-[var(--border)] rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]">
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-medium text-[var(--text)] hover:bg-[var(--bg-subtle)]/70 transition-colors">
            <span className="text-[0.95rem] font-semibold leading-snug">{item.question}</span>
            <ChevronDown
              className="lk-faq-chevron h-4 w-4 shrink-0 text-[var(--muted)]"
              aria-hidden="true"
            />
          </summary>
          <div className="px-5 pb-5 pt-0.5 text-sm leading-relaxed text-[var(--muted)] max-w-[68ch]">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
