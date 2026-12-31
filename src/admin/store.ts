import type { Content } from '../data/content';
import { formatPhone } from '../lib/site';

export type { Content };

export const KEYS: (keyof Content)[] = ['projects', 'plans', 'posts', 'faqs', 'site', 'terms'];

export interface Draft {
  /** The live content this draft started from. */
  base: Content;
  data: Content;
}

export type Path = (string | number)[];

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export const getAt = (root: unknown, path: Path): any => path.reduce<any>((v, k) => v?.[k], root);

export function setAt<T>(root: T, path: Path, value: unknown): T {
  if (!path.length) return value as T;
  const [head, ...rest] = path;
  const copy: any = Array.isArray(root) ? [...root] : { ...root };
  copy[head] = setAt(copy[head], rest, value);
  return copy;
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isList = (v: unknown): v is { id: string }[] => Array.isArray(v) && v.length > 0 && v.every((i) => isObject(i) && 'id' in i);

/** Three-way merge: my edits win, everything I did not touch follows the newer version. */
export function merge(base: any, mine: any, theirs: any): any {
  if (same(mine, base)) return theirs;
  if (same(theirs, base) || same(mine, theirs)) return mine;
  if (isList(base) && isList(mine) && isList(theirs)) {
    const by = (l: { id: string }[]) => new Map(l.map((i) => [i.id, i]));
    const b = by(base), t = by(theirs), m = by(mine);
    const kept = mine
      .filter((i) => t.has(i.id) || !b.has(i.id) || !same(i, b.get(i.id)))
      .map((i) => (t.has(i.id) && b.has(i.id) ? merge(b.get(i.id), i, t.get(i.id)) : i));
    return [...kept, ...theirs.filter((i) => !b.has(i.id) && !m.has(i.id))];
  }
  if (isObject(base) && isObject(mine) && isObject(theirs)) {
    const out: Record<string, unknown> = {};
    for (const k of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const v = merge(base[k], mine[k], theirs[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  return mine;
}

const DRAFT_KEY = 'gcs_admin_draft_v2';

/** Unsaved edits from last time, on top of whatever is live now. */
export function loadDraft(live: Content): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Draft;
      const data = Object.fromEntries(KEYS.map((k) => [k, merge(saved.base[k] ?? live[k], saved.data[k] ?? live[k], live[k])])) as unknown as Content;
      return { base: live, data: tidy(data) };
    }
  } catch {
    // unreadable draft: start from the live content
  }
  return { base: live, data: live };
}

export function saveDraft(draft: Draft): boolean {
  try {
    if (same(draft.data, draft.base)) localStorage.removeItem(DRAFT_KEY);
    else localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

/** Position fields always follow the order of the list. */
export function tidy(c: Content): Content {
  const projects = c.projects.map((p, i) => (p.order === i + 1 ? p : { ...p, order: i + 1 }));
  const posts = c.posts.map((p, i) => (p.order === i + 1 ? p : { ...p, order: i + 1 }));
  const plans = c.plans.map((p, i) => {
    const index = String(i + 1).padStart(2, '0');
    return p.index === index ? p : { ...p, index };
  });
  return { ...c, projects, posts, plans };
}

/** Accepts a backup file and keeps only well-formed sections. */
export function readBackup(input: Record<string, unknown>): Partial<Content> {
  const list = (value: unknown, keys: string[]) =>
    Array.isArray(value) && value.every((item) => isObject(item) && keys.every((k) => k in item));
  const out: any = {};
  if (list(input.projects, ['id', 'name', 'category', 'url', 'screenshot'])) out.projects = input.projects;
  if (list(input.plans, ['id', 'name', 'price', 'features'])) out.plans = input.plans;
  if (list(input.posts, ['id', 'title', 'excerpt', 'content'])) out.posts = input.posts;
  if (list(input.faqs, ['id', 'question', 'answer'])) out.faqs = input.faqs;
  if (list(input.terms, ['id', 'title', 'body'])) out.terms = input.terms;
  const site = input.site;
  if (isObject(site) && ['contact', 'home', 'samples', 'pages', 'about'].every((k) => isObject(site[k]))) out.site = site;
  return out;
}

/** How many things differ from the live site. */
export function countChanges({ base, data }: Draft): number {
  const count = (a: any, b: any, key = ''): number => {
    if (same(a, b) || key === 'order' || key === 'index') return 0;
    if (isList(a) && Array.isArray(b)) {
      const old = new Map(a.map((i) => [i.id, i])), now = new Set(b.map((i) => i.id));
      const gone = a.filter((i) => !now.has(i.id)).length;
      const each = b.reduce((n: number, i) => n + (old.has(i.id) ? count(old.get(i.id), i) : 1), 0);
      const seq = (l: { id: string }[]) => l.map((i) => i.id).filter((id) => old.has(id) && now.has(id)).join();
      return gone + each + (seq(a) === seq(b) ? 0 : 1);
    }
    if (isObject(a) && isObject(b)) return [...new Set([...Object.keys(a), ...Object.keys(b)])].reduce((n, k) => n + count(a[k], b[k], k), 0);
    if (Array.isArray(a) && Array.isArray(b) && a.length === b.length && key !== 'faqPicks') return a.reduce((n: number, v, i) => n + count(v, b[i]), 0);
    return 1;
  };
  return KEYS.reduce((n, k) => n + count(base[k], data[k]), 0);
}

/* ---- Things that would look broken on the site ---- */

export interface Problem { tab: string; text: string }

export function findProblems({ projects, plans, posts, faqs, site, terms }: Content): Problem[] {
  const out: Problem[] = [];
  const need = (tab: string, label: string, value: string | undefined, what: string) => {
    if (!value?.trim()) out.push({ tab, text: `${label || 'New item'} needs ${what}.` });
  };
  for (const p of projects) {
    need('sites', p.name, p.name, 'a name');
    need('sites', p.name, p.screenshot, 'a desktop picture');
    let ok = false;
    try { ok = /^https?:$/.test(new URL(p.url).protocol) && new URL(p.url).hostname.includes('.'); } catch { /* not a link */ }
    if (!ok) out.push({ tab: 'sites', text: `${p.name || 'New website'} needs a full link, like https://example.com.` });
  }
  if (!projects.length) out.push({ tab: 'sites', text: 'Keep at least one website.' });
  for (const p of plans) {
    need('plans', p.name, p.name, 'a name');
    if (!/\d/.test(p.price)) out.push({ tab: 'plans', text: `${p.name || 'New plan'} needs a price.` });
  }
  if (!plans.length) out.push({ tab: 'plans', text: 'Keep at least one plan.' });
  for (const p of posts) { need('blog', p.title, p.title, 'a title'); need('blog', p.title, p.content.join(''), 'some text'); }
  for (const f of faqs) { need('faqs', f.question, f.question, 'a question'); need('faqs', f.question, f.answer, 'an answer'); }
  for (const t of terms) { need('pages', t.title, t.title, 'a heading'); need('pages', t.title, t.body, 'some text'); }
  if (!/^\d{10,15}$/.test(site.contact.whatsapp)) out.push({ tab: 'contact', text: 'The WhatsApp number needs the country code and only digits, like 919873721207.' });
  need('home', 'The homepage', site.home.headline, 'a headline');
  need('contact', 'The Instagram link', site.contact.instagram, 'an address');
  return out;
}

export const showPhone = (digits: string) => (/^\d{10,15}$/.test(digits) ? formatPhone(digits) : '');
