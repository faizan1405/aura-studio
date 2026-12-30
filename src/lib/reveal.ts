import { useLayoutEffect, type RefObject } from 'react';

const TARGETS = [
  '.hero-top-row',
  '.hero-title',
  '.hero-subtitle',
  '.scroll-indicator',
  '.category-bar',
  '.project-card',
  '.pricing-card',
  '.article-card',
  '.info-block',
  '.terms-item',
  '.faq-item',
  '.pricing-custom-banner',
  '.blog-reader-cover',
  '.blog-reader-card',
].join(',');

/**
 * One quiet fade-and-rise as content enters the screen.
 * Uses a data attribute (React leaves it alone) and `translate`, so hover transforms are never overridden.
 */
export function useReveal(rootRef: RefObject<HTMLElement | null>, page: string) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || page === 'admin' || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const seen = new WeakSet<Element>();

    const viewport = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, index) => {
            const el = entry.target as HTMLElement;
            viewport.unobserve(el);
            delete el.dataset.reveal;
            el.animate(
              [
                { opacity: 0, translate: '0 18px' },
                { opacity: 1, translate: '0 0' },
              ],
              {
                duration: 800,
                delay: Math.min(index, 5) * 80,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'backwards',
              }
            );
          });
      },
      { rootMargin: '0px 0px -5% 0px' }
    );

    const scan = () =>
      root.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        el.dataset.reveal = '';
        viewport.observe(el);
      });

    // Lazy-loaded pages and category filters add nodes after the first scan.
    const added = new MutationObserver(scan);
    added.observe(root, { childList: true, subtree: true });
    scan();

    return () => {
      added.disconnect();
      viewport.disconnect();
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => delete el.dataset.reveal);
    };
  }, [rootRef, page]);
}
