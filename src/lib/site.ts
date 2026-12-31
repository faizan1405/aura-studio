/** `vite build --mode preview` makes a self-contained copy: relative files, no address-bar routing. */
export const PREVIEW = import.meta.env.MODE === 'preview';

export const asset = (path: string) =>
  /^(https?:|data:|blob:)/.test(path) ? path : import.meta.env.BASE_URL + path.replace(/^\//, '');

export const PHONE = '+91 98737 21207';
export const INSTAGRAM = 'https://www.instagram.com/globalcloudshift';
export const MAP_LINK =
  'https://www.google.com/maps/search/?api=1&query=Innov8+Coworking+Space+Regal+Building+Connaught+Place+New+Delhi';

export const wa = (message: string) => `https://wa.me/919873721207?text=${encodeURIComponent(message)}`;
export const WA_HELLO = wa('Hi! Mujhe apne business ke liye website banwani hai. Plans ki details bhej dijiye.');

/** Pinned, scroll-driven scenes are skipped for people who ask for less motion and on very short screens. */
export const calm = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(max-height: 480px)').matches;
