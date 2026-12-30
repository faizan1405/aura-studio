import projects from '../content/projects.json';
import plans from '../content/pricing.json';
import posts from '../content/articles.json';
import faqs from '../content/faqs.json';
import settings from '../content/settings.json';
import type { ProjectItem } from '../data/projects';
import type { PricingPlan } from '../data/pricing';
import type { ArticleItem } from '../data/articles';
import type { FaqItem } from '../data/faqs';

export interface Content {
  projects: ProjectItem[];
  plans: PricingPlan[];
  posts: ArticleItem[];
  faqs: FaqItem[];
  settings: { metaPixelId: string };
}

export const FILES: Record<keyof Content, string> = {
  projects: 'src/content/projects.json',
  plans: 'src/content/pricing.json',
  posts: 'src/content/articles.json',
  faqs: 'src/content/faqs.json',
  settings: 'src/content/settings.json',
};

export const KEYS = Object.keys(FILES) as (keyof Content)[];

/** What the deployed website is showing right now. */
export const LIVE: Content = { projects, plans, posts, faqs, settings };

export interface Draft {
  /** The published content this draft started from, used to detect outside changes. */
  base: Content;
  data: Content;
  publishedAt?: number;
}

const DRAFT_KEY = 'gcs_admin_draft_v1';
const LEGACY_DONE_KEY = 'gcs_legacy_handled';

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

const fresh = (): Draft => ({ base: LIVE, data: LIVE });

export function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const draft = JSON.parse(raw) as Draft;
      const hasEdits = !same(draft.data, draft.base);
      // Right after publishing, the site needs a few minutes to redeploy.
      const deploying = draft.publishedAt && Date.now() - draft.publishedAt < 15 * 60 * 1000;
      if (!same(draft.data, LIVE) && (hasEdits || deploying)) {
        // Sections you have not edited follow the live site, so they never go stale.
        if (!deploying) {
          for (const key of KEYS) {
            if (same(draft.data[key], draft.base[key])) {
              draft.base = { ...draft.base, [key]: LIVE[key] };
              draft.data = { ...draft.data, [key]: LIVE[key] };
            }
          }
          // Sync live blog cover images for posts whose image was not custom-edited in this draft.
          const livePostsById = new Map(LIVE.posts.map((p) => [p.id, p]));
          const basePostsById = new Map(draft.base.posts.map((p) => [p.id, p]));
          draft.data = {
            ...draft.data,
            posts: draft.data.posts.map((post) => {
              const livePost = livePostsById.get(post.id);
              const basePost = basePostsById.get(post.id);
              const untouchedImage =
                !post.image ||
                post.image.startsWith('/screenshots/') ||
                (basePost && post.image === basePost.image);
              if (livePost?.image && untouchedImage && !post.image?.startsWith('data:image/')) {
                return { ...post, image: livePost.image };
              }
              return post;
            }),
          };
          draft.base = {
            ...draft.base,
            posts: draft.base.posts.map((post) => {
              const livePost = livePostsById.get(post.id);
              return livePost?.image ? { ...post, image: livePost.image } : post;
            }),
          };
        }
        return draft;
      }
      localStorage.removeItem(DRAFT_KEY);
    }
  } catch {
    // unreadable draft: start from the live content
  }
  return fresh();
}

export function saveDraft(draft: Draft): boolean {
  try {
    if (same(draft.data, LIVE) && same(draft.base, LIVE)) localStorage.removeItem(DRAFT_KEY);
    else localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

/** Accepts a backup file or old saved data and keeps only well formed sections. */
export function readSections(input: Record<string, unknown>): Partial<Content> {
  const list = (value: unknown, keys: string[]) =>
    Array.isArray(value) &&
    value.every((item) => item && typeof item === 'object' && keys.every((k) => k in item));
  const out: Partial<Content> = {};
  if (list(input.projects, ['id', 'name', 'category', 'url', 'screenshot']))
    out.projects = (input.projects as ProjectItem[]).map((p, i) => ({
      ...p,
      order: i + 1,
      screenshot: p.screenshot.replace(/(\/screenshots\/gcs-[a-z0-9]+)\.png$/, '$1.webp'),
    }));
  if (list(input.plans, ['id', 'name', 'price', 'features'])) out.plans = input.plans as PricingPlan[];
  const posts = input.blogs ?? input.posts;
  if (list(posts, ['id', 'title', 'excerpt', 'content'])) out.posts = posts as ArticleItem[];
  if (list(input.faqs, ['id', 'question', 'answer'])) out.faqs = input.faqs as FaqItem[];
  const s = input.settings as Content['settings'] | undefined;
  if (s && typeof s.metaPixelId === 'string') out.settings = { metaPixelId: s.metaPixelId };
  return out;
}

/** Edits made with the previous admin panel lived only in this browser. */
export function findLegacyEdits(): Partial<Content> | null {
  try {
    if (localStorage.getItem(LEGACY_DONE_KEY)) return null;
    const read = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null');
    const found = readSections({
      projects: read('aura_studio_projects_v1'),
      plans: read('gcs_pricing_plans_v1'),
      blogs: read('gcs_blog_posts_v1'),
      faqs: read('gcs_faqs_v1'),
    });
    const changed = Object.entries(found).filter(([k, v]) => !same(v, LIVE[k as keyof Content]));
    return changed.length ? (Object.fromEntries(changed) as Partial<Content>) : null;
  } catch {
    return null;
  }
}

export function markLegacyHandled() {
  try {
    localStorage.setItem(LEGACY_DONE_KEY, '1');
  } catch {
    // ignore
  }
}
