import { LIVE, type Content } from '../data/content';
import { formatPhone } from '../lib/site';

export type { Content };
export { LIVE };

export const FILES: Record<keyof Content, string> = {
  projects: 'src/content/projects.json',
  plans: 'src/content/pricing.json',
  posts: 'src/content/articles.json',
  faqs: 'src/content/faqs.json',
  site: 'src/content/site.json',
  terms: 'src/content/terms.json',
};
export const KEYS = Object.keys(FILES) as (keyof Content)[];

/** Where an uploaded picture is stored, by section. */
export const IMAGE_FOLDER: Record<string, string> = { projects: 'screenshots', posts: 'blog', site: 'mock' };

export interface Draft {
  /** The published content this draft started from. */
  base: Content;
  data: Content;
  publishedAt?: number;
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
const OLD_DRAFT_KEY = 'gcs_admin_draft_v1';

export function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY) ?? localStorage.getItem(OLD_DRAFT_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Draft;
      // Drafts from the older panel have no text or terms: those follow the live site.
      const whole = (c: Content) => Object.fromEntries(KEYS.map((k) => [k, c[k] ?? LIVE[k]])) as unknown as Content;
      const draft = { ...saved, base: whole(saved.base), data: whole(saved.data) };
      const deploying = draft.publishedAt && Date.now() - draft.publishedAt < 10 * 60 * 1000;
      if (deploying) return draft;
      const data = Object.fromEntries(KEYS.map((k) => [k, merge(draft.base[k], draft.data[k], LIVE[k])])) as unknown as Content;
      return { base: LIVE, data: tidy(data) };
    }
  } catch {
    // unreadable draft: start from the live content
  }
  return { base: LIVE, data: LIVE };
}

export function saveDraft(draft: Draft): boolean {
  try {
    if (same(draft.data, LIVE) && same(draft.base, LIVE)) localStorage.removeItem(DRAFT_KEY);
    else localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    localStorage.removeItem(OLD_DRAFT_KEY);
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

/* ---- What changed, in words ---- */

export interface ChangeLine { section: keyof Content; where: string; before?: unknown; after?: unknown; note?: string }

const WORDS: Record<string, string> = {
  site: '', home: 'Homepage', contact: 'Contact', pages: 'Page', about: 'About page', samples: 'Sample', cta: 'button', nav: 'menu', line: 'tagline',
  requests: 'chat', news: 'offer strip', hours: 'extra line', photo2: 'second photo', words: 'photo words', words2: 'second photo words', faqPicks: 'questions shown', screenshot: 'desktop picture',
  phone: 'phone picture', colour: 'backdrop', url: 'link', body: 'text', whatsapp: 'WhatsApp number', hello: 'first WhatsApp message', image: 'cover', excerpt: 'summary',
};
const words = (path: Path) =>
  path
    .map((k) => (typeof k === 'number' || /^\d+$/.test(k) ? String(Number(k) + 1) : WORDS[k] ?? k.replace(/([A-Z])/g, ' $1').toLowerCase()))
    .filter(Boolean)
    .join(' ');

const nameOf = (i: any) => i.name || i.title || i.question || 'Untitled';
const SKIP = new Set(['order', 'index', 'id']);

function leaves(before: any, after: any, path: Path, out: { path: Path; before: unknown; after: unknown }[]) {
  if (same(before, after)) return;
  if (isObject(before) && isObject(after)) {
    for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) if (!SKIP.has(k)) leaves(before[k], after[k], [...path, k], out);
  } else if (Array.isArray(before) && Array.isArray(after) && before.length === after.length && path[path.length - 1] !== 'faqPicks') {
    before.forEach((b, i) => leaves(b, after[i], [...path, i], out));
  } else out.push({ path, before, after });
}

export function listChanges({ base, data }: Draft): ChangeLine[] {
  const out: ChangeLine[] = [];
  for (const section of KEYS) {
    if (section === 'site') {
      const found: { path: Path; before: unknown; after: unknown }[] = [];
      leaves(base.site, data.site, [], found);
      out.push(...found.map((f) => ({ section, where: words(f.path), before: f.before, after: f.after })));
      continue;
    }
    const before = base[section] as { id: string }[], after = data[section] as { id: string }[];
    const old = new Map(before.map((i) => [i.id, i])), now = new Set(after.map((i) => i.id));
    for (const i of before) if (!now.has(i.id)) out.push({ section, where: nameOf(i), note: 'Removed' });
    for (const i of after) {
      if (!old.has(i.id)) { out.push({ section, where: nameOf(i), note: 'Added' }); continue; }
      const found: { path: Path; before: unknown; after: unknown }[] = [];
      leaves(old.get(i.id), i, [], found);
      out.push(...found.map((f) => ({ section, where: `${nameOf(i)}: ${words(f.path)}`, before: f.before, after: f.after })));
    }
    const keep = (l: { id: string }[], has: (id: string) => boolean) => l.map((i) => i.id).filter(has).join();
    if (keep(before, (id) => now.has(id)) !== keep(after, (id) => old.has(id))) out.push({ section, where: 'Order', note: 'Changed' });
  }
  return out;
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
