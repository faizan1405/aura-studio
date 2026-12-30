import settings from '../content/settings.json';

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; callMethod?: (...a: unknown[]) => void };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const PIXEL_ID = settings.metaPixelId.trim();

function getFbq(): Fbq | null {
  if (!/^\d{5,20}$/.test(PIXEL_ID)) return null;
  if (!window.fbq) {
    const fbq: Fbq = (...args) => {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue!.push(args);
    };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = '2.0';
    window.fbq = window._fbq = fbq;
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
    fbq('init', PIXEL_ID);
  }
  return window.fbq;
}

export function trackPageView() {
  getFbq()?.('track', 'PageView');
}

/** Counts every click on a WhatsApp link as a Lead. */
export function trackWhatsAppLeads() {
  const onClick = (e: MouseEvent) => {
    if ((e.target as Element | null)?.closest?.('a[href*="wa.me/"]')) getFbq()?.('track', 'Lead');
  };
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
