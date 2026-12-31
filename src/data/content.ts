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

export const LIVE: Content = { projects, plans, posts, faqs, site, terms };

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
