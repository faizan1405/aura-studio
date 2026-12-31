import projects from '../content/projects.json';
import plans from '../content/pricing.json';
import posts from '../content/articles.json';
import faqs from '../content/faqs.json';
import site from '../content/site.json';
import terms from '../content/terms.json';

export interface ProjectItem {
  id: string;
  order: number;
  name: string;
  category: string;
  screenshot: string;
  url: string;
  featured: boolean;
  /** Phone screenshot and backdrop colour for the homepage reel. */
  phone?: string;
  colour?: string;
}

export interface PricingPlan {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  price: string;
  period: string;
  featured?: boolean;
  features: string[];
}

export interface ArticleItem {
  id: string;
  order: number;
  title: string;
  category: string;
  readTime: string;
  date: string;
  image?: string;
  excerpt: string;
  content: string[];
}

export interface FaqItem { id: string; question: string; answer: string }
export interface TermItem { id: string; title: string; body: string }
export type Site = typeof site;

/** Everything the admin panel can edit. One JSON file per key, see admin/store.ts. */
export interface Content {
  projects: ProjectItem[];
  plans: PricingPlan[];
  posts: ArticleItem[];
  faqs: FaqItem[];
  site: Site;
  terms: TermItem[];
}

/** What ships with the code: used until something is saved in the admin panel, and for fields newer than the saved copy. */
const BUILT_IN: Content = { projects, plans, posts, faqs, site, terms };

/** Saved values win. Text fields the saved copy does not know yet come from the code. */
export function complete(saved: Partial<Content> | null | undefined): Content {
  const fill = (base: any, own: any): any => {
    if (own === undefined) return base;
    if (!base || typeof base !== 'object' || Array.isArray(base) || !own || typeof own !== 'object') return own;
    return Object.fromEntries([...new Set([...Object.keys(base), ...Object.keys(own)])].map((k) => [k, fill(base[k], own[k])]));
  };
  return saved ? { ...BUILT_IN, ...saved, site: fill(BUILT_IN.site, saved.site) } : BUILT_IN;
}

/** The server puts the saved content into the page, see public/server/page.php. */
function fromPage(): Partial<Content> | null {
  try {
    return JSON.parse(document.getElementById('gcs-content')?.textContent || 'null');
  } catch {
    return null;
  }
}

export const LIVE: Content = complete(fromPage());

// `let` on purpose: the admin preview swaps these, and importers see the new value on their next render.
export let PROJECTS = LIVE.projects;
export let PLANS = LIVE.plans;
export let ARTICLES = LIVE.posts;
export let FAQS = LIVE.faqs;
export let SITE = LIVE.site;
export let TERMS = LIVE.terms;

export function applyContent(c: Content) {
  PROJECTS = c.projects; PLANS = c.plans; ARTICLES = c.posts; FAQS = c.faqs; SITE = c.site; TERMS = c.terms;
}
