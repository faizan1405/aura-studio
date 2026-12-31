import { PLANS, SITE } from '../data/content';

/** `vite build --mode preview` makes a self-contained copy: relative files, no address-bar routing. */
export const PREVIEW = import.meta.env.MODE === 'preview';

export const asset = (path: string) =>
  /^(https?:|data:|blob:)/.test(path) ? path : import.meta.env.BASE_URL + path.replace(/^\//, '');

/** 919873721207 -> +91 98737 21207 */
export const formatPhone = (digits: string) =>
  digits.length === 12 && digits.startsWith('91') ? `+91 ${digits.slice(2, 7)} ${digits.slice(7)}` : `+${digits}`;

export const phone = () => formatPhone(SITE.contact.whatsapp);
export const wa = (message: string) => `https://wa.me/${SITE.contact.whatsapp}?text=${encodeURIComponent(message)}`;
export const waHello = () => wa(SITE.contact.hello);
export const mapLink = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.contact.mapSearch)}`;
export const mapEmbed = () => `https://maps.google.com/maps?q=${encodeURIComponent(SITE.contact.mapSearch)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

/** Fills {price}, {phone} and {name}, and keeps the number written inside older answers up to date. */
export const fill = (text: string, name = '') =>
  text
    .replaceAll('{price}', PLANS[0]?.price ?? '')
    .replaceAll('{phone}', phone())
    .replaceAll('{name}', name)
    .replaceAll('+91 98737 21207', phone());

/** Pinned, scroll-driven scenes are skipped for people who ask for less motion and on very short screens. */
export const calm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(max-height: 480px)').matches;
