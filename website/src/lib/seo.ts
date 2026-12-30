import { useEffect } from 'react';

const SITE_ORIGIN = 'https://lowkeysend.lowkeysend.workers.dev';

function setMetaTag(selector: string, attrs: Record<string, string>, content: string): void {
  let meta = document.querySelector<HTMLMetaElement>(selector);
  if (!meta) {
    meta = document.createElement('meta');
    for (const [k, v] of Object.entries(attrs)) {
      meta.setAttribute(k, v);
    }
    document.head.appendChild(meta);
  }
  meta.content = content;
}

function setCanonicalUrl(href: string): void {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function usePageMeta(
  title: string,
  description: string,
  options: { noIndex?: boolean } = {}
): void {
  useEffect(() => {
    const cleanPath = window.location.pathname === '/' ? '/' : window.location.pathname.replace(/\/+$/, '');
    const canonical = `${SITE_ORIGIN}${cleanPath}`;

    document.title = title;
    setCanonicalUrl(canonical);
    setMetaTag('meta[name="description"]', { name: 'description' }, description);
    setMetaTag('meta[property="og:url"]', { property: 'og:url' }, canonical);
    setMetaTag('meta[property="og:title"]', { property: 'og:title' }, title);
    setMetaTag('meta[property="og:description"]', { property: 'og:description' }, description);
    setMetaTag('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
    setMetaTag('meta[name="twitter:description"]', { name: 'twitter:description' }, description);
    setMetaTag(
      'meta[name="robots"]',
      { name: 'robots' },
      options.noIndex ? 'noindex, nofollow' : 'index, follow'
    );
  }, [title, description, options.noIndex]);
}

export function useRevealOnScroll<T extends HTMLElement>(ref: React.RefObject<T | null>): void {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      node.classList.add('is-visible');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
}
