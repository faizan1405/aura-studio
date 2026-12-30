import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CreditCard,
  Download,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Pencil,
  Plus,
  Rocket,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import type { PricingPlan } from '../data/pricing';
import type { ArticleItem } from '../data/articles';
import type { FaqItem } from '../data/faqs';
import {
  findLegacyEdits,
  KEYS,
  LIVE,
  loadDraft,
  markLegacyHandled,
  readSections,
  same,
  saveDraft,
  type Content,
  type Draft,
} from './store';
import { publish, REPO } from './publish';
import './admin.css';

const ADMIN_PASS = 'Portfolio2026';
const AUTH_KEY = 'aura_admin_unlocked';
const TOKEN_KEY = 'gcs_github_token';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'plans', label: 'Pricing', icon: CreditCard },
  { id: 'posts', label: 'Blog', icon: BookOpen },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

type Tab = (typeof TABS)[number]['id'];
type ListKey = 'projects' | 'plans' | 'posts' | 'faqs';
type Editing =
  | { key: 'projects'; item: ProjectItem; isNew: boolean }
  | { key: 'plans'; item: PricingPlan; isNew: boolean }
  | { key: 'posts'; item: ArticleItem; isNew: boolean }
  | { key: 'faqs'; item: FaqItem; isNew: boolean };

const storage = {
  get(area: 'local' | 'session', key: string) {
    try {
      return (area === 'local' ? localStorage : sessionStorage).getItem(key);
    } catch {
      return null;
    }
  },
  set(area: 'local' | 'session', key: string, value: string | null) {
    try {
      const target = area === 'local' ? localStorage : sessionStorage;
      if (value === null) target.removeItem(key);
      else target.setItem(key, value);
    } catch {
      // ignore
    }
  },
};

/** Shrinks an uploaded screenshot so the website stays fast. */
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This file is not a readable image.'));
    };
    img.onload = () => {
      const scale = Math.min(1, 1200 / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const webp = canvas.toDataURL('image/webp', 0.82);
      resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82));
    };
    img.src = url;
  });
}

const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60);

const uniqueId = (base: string, taken: { id: string }[]) => {
  const root = base || 'item';
  let id = root;
  for (let n = 2; taken.some((t) => t.id === id); n++) id = `${root}-${n}`;
  return id;
};

function renumber<K extends ListKey>(key: K, list: Content[K]): Content[K] {
  if (key === 'faqs') return list;
  return list.map((item, i) =>
    key === 'plans' ? { ...item, index: String(i + 1).padStart(2, '0') } : { ...item, order: i + 1 }
  ) as Content[K];
}

function countChanges(draft: Draft): number {
  return KEYS.reduce((total, key) => {
    const before = draft.base[key];
    const after = draft.data[key];
    if (same(before, after)) return total;
    if (!Array.isArray(before) || !Array.isArray(after)) return total + 1;
    const old = new Map(before.map((i) => [i.id, i]));
    const edited = after.filter((i) => !same(old.get(i.id), i)).length;
    const removed = before.filter((i) => !after.some((a) => a.id === i.id)).length;
    return total + Math.max(1, edited + removed);
  }, 0);
}

export function AdminPage({ onNavigateHome }: { onNavigateHome: () => void }) {
  const [unlocked, setUnlocked] = useState(() => storage.get('session', AUTH_KEY) === 'true');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  if (!unlocked) {
    return (
      <div className="gcp-login">
        <form
          className="gcp-login-card"
          onSubmit={(e) => {
            e.preventDefault();
            if (password !== ADMIN_PASS) return setAuthError('Incorrect password.');
            storage.set('session', AUTH_KEY, 'true');
            setUnlocked(true);
          }}
        >
          <img src="/logo.jpg" alt="Global Cloudshift" width={173} height={32} className="site-logo-img" />
          <span className="hero-eyebrow">ADMIN CONSOLE</span>
          <h1>Welcome back</h1>
          <label className="gcp-field">
            <span>Password</span>
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {authError && <p className="gcp-error">{authError}</p>}
          <button type="submit" className="gcp-btn gcp-btn-primary gcp-btn-block">
            <Lock size={15} /> Unlock Dashboard
          </button>
          <button type="button" className="gcp-btn gcp-btn-ghost gcp-btn-block" onClick={onNavigateHome}>
            Back to website
          </button>
        </form>
      </div>
    );
  }

  return (
    <Console
      onNavigateHome={onNavigateHome}
      onSignOut={() => {
        storage.set('session', AUTH_KEY, null);
        storage.set('session', TOKEN_KEY, null);
        setPassword('');
        setUnlocked(false);
      }}
    />
  );
}

function Console({ onNavigateHome, onSignOut }: { onNavigateHome: () => void; onSignOut: () => void }) {
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [legacy, setLegacy] = useState(findLegacyEdits);
  const [tab, setTab] = useState<Tab>('overview');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Editing | null>(null);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [token, setToken] = useState(() => storage.get('session', TOKEN_KEY) ?? storage.get('local', TOKEN_KEY) ?? '');
  const [question, setQuestion] = useState<Question | null>(null);
  const toastTimer = useRef<number>(0);

  const { data } = draft;
  const changes = countChanges(draft);
  const deploying = !changes && !same(data, LIVE);

  const notify = (text: string, bad = false) => {
    window.clearTimeout(toastTimer.current);
    setToast({ text, bad });
    toastTimer.current = window.setTimeout(() => setToast(null), bad ? 7000 : 2600);
  };

  const commitDraft = (next: Draft) => {
    setDraft(next);
    if (!saveDraft(next)) notify('Browser storage is full. Publish now, or your changes will be lost on refresh.', true);
  };

  const update = (patch: Partial<Content>) => commitDraft({ ...draft, data: { ...data, ...patch } });

  useEffect(() => {
    if (!changes) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changes]);

  const setList = <K extends ListKey>(key: K, list: Content[K]) => update({ [key]: renumber(key, list) } as Partial<Content>);

  const move = (key: ListKey, index: number, step: -1 | 1) => {
    const list = [...data[key]] as { id: string }[];
    const [item] = list.splice(index, 1);
    list.splice(index + step, 0, item);
    setList(key, list as Content[ListKey]);
  };

  const remove = (key: ListKey, id: string, label: string) => {
    setQuestion({
      text: `Delete "${label}"? It leaves the website when you publish.`,
      yes: 'Delete',
      run: () => {
        setList(key, (data[key] as { id: string }[]).filter((i) => i.id !== id) as Content[ListKey]);
        notify('Removed from draft');
      },
    });
  };

  const saveItem = (next: Editing) => {
    const list = data[next.key] as { id: string }[];
    setList(
      next.key,
      (next.isNew ? [...list, next.item] : list.map((i) => (i.id === next.item.id ? next.item : i))) as Content[ListKey]
    );
    setEditing(null);
    notify('Saved to draft. Press Publish to put it live.');
  };

  const handlePublish = async () => {
    if (!changes) return notify('Nothing new to publish. Edit something first.');
    if (!token) {
      window.scrollTo({ top: 0 });
      setTab('settings');
      return notify('Connect GitHub first. One time setup, see the steps below.', true);
    }
    setPublishing(true);
    try {
      const published = await publish(token, draft);
      commitDraft({ base: published, data: published, publishedAt: Date.now() });
      notify('Published! The website updates in about 2 minutes.');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Publishing failed.', true);
    } finally {
      setPublishing(false);
    }
  };

  const q = query.trim().toLowerCase();
  const matches = (...fields: string[]) => !q || fields.some((f) => f.toLowerCase().includes(q));

  const startNew = () => {
    if (tab === 'projects')
      setEditing({ key: 'projects', isNew: true, item: { id: '', order: data.projects.length + 1, name: '', category: '', url: '', screenshot: '', featured: false } });
    if (tab === 'plans')
      setEditing({ key: 'plans', isNew: true, item: { id: '', index: '', name: '', subtitle: '', price: '₹', period: 'per month', featured: false, features: [] } });
    if (tab === 'posts')
      setEditing({ key: 'posts', isNew: true, item: { id: '', order: data.posts.length + 1, title: '', category: 'Strategy', readTime: '', date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), image: '', excerpt: '', content: [] } });
    if (tab === 'faqs') setEditing({ key: 'faqs', isNew: true, item: { id: '', question: '', answer: '' } });
  };

  const rowActions = (key: ListKey, index: number, item: { id: string }, label: string) => (
    <div className="gcp-actions">
      <button type="button" className="gcp-icon" disabled={Boolean(q) || index === 0} onClick={() => move(key, index, -1)} aria-label={`Move ${label} up`}>
        <ArrowUp size={15} />
      </button>
      <button type="button" className="gcp-icon" disabled={Boolean(q) || index === data[key].length - 1} onClick={() => move(key, index, 1)} aria-label={`Move ${label} down`}>
        <ArrowDown size={15} />
      </button>
      <button type="button" className="gcp-icon" onClick={() => setEditing({ key, item, isNew: false } as Editing)} aria-label={`Edit ${label}`}>
        <Pencil size={15} />
      </button>
      <button type="button" className="gcp-icon is-danger" onClick={() => remove(key, item.id, label)} aria-label={`Delete ${label}`}>
        <Trash2 size={15} />
      </button>
    </div>
  );

  const toolbar = (addLabel: string) => (
    <div className="gcp-toolbar">
      <label className="gcp-search">
        <Search size={15} />
        <input type="search" placeholder="Search" aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <button type="button" className="gcp-btn gcp-btn-dark" onClick={startNew}>
        <Plus size={16} /> {addLabel}
      </button>
    </div>
  );

  const checks = [
    { ok: data.projects.length >= 4, text: `${data.projects.length} projects in portfolio`, fix: 'Add your featured projects in Projects.', tab: 'projects' as Tab },
    { ok: Boolean(token), text: token ? 'GitHub connected for publishing' : 'GitHub not connected', fix: 'Connect once in Settings, then Publish works.', tab: 'settings' as Tab },
  ];

  const current = TABS.find((t) => t.id === tab)!;

  return (
    <div className="gcp-app">
      <header className="gcp-top">
        <div className="gcp-top-inner">
          <img src="/logo.jpg" alt="Global Cloudshift" width={151} height={28} className="site-logo-img" />
          <span className={`gcp-status${changes ? ' is-pending' : ''}`} role="status">
            {changes ? `${changes} unpublished` : deploying ? 'Deploying…' : 'All live'}
          </span>
          <div className="gcp-top-actions">
            <button type="button" className="gcp-icon" onClick={onNavigateHome} aria-label="View website">
              <ExternalLink size={16} />
            </button>
            <button type="button" className="gcp-icon" onClick={onSignOut} aria-label="Sign out">
              <Lock size={16} />
            </button>
            <button type="button" className="gcp-btn gcp-btn-primary" disabled={publishing} onClick={handlePublish}>
              <Rocket size={15} /> {publishing ? 'Publishing…' : 'Publish'}
            </button>
          </div>
        </div>
      </header>

      <div className="gcp-body">
        <nav className="gcp-nav" aria-label="Admin sections">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={tab === id ? 'is-active' : ''}
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => {
                setTab(id);
                setQuery('');
              }}
            >
              <Icon size={17} />
              <span>{label}</span>
              {(id === 'projects' || id === 'plans' || id === 'posts' || id === 'faqs') && <em>{data[id].length}</em>}
            </button>
          ))}
        </nav>

        <main className="gcp-main">
          {legacy && (
            <div className="gcp-banner">
              <p>
                This browser has edits from the old admin panel that visitors never saw: <b>{Object.keys(legacy).join(', ')}</b>.
              </p>
              <button type="button" className="gcp-btn gcp-btn-dark" onClick={() => { update(legacy); markLegacyHandled(); setLegacy(null); }}>
                Add to draft
              </button>
              <button type="button" className="gcp-btn gcp-btn-ghost" onClick={() => { markLegacyHandled(); setLegacy(null); }}>
                Ignore
              </button>
            </div>
          )}

          <h1 className="gcp-title">{current.label}</h1>

          {tab === 'overview' && (
            <>
              <div className="gcp-stats">
                {(['projects', 'plans', 'posts', 'faqs'] as const).map((key) => (
                  <button key={key} type="button" onClick={() => setTab(key)}>
                    <strong>{data[key].length}</strong>
                    <span>{TABS.find((t) => t.id === key)!.label}</span>
                  </button>
                ))}
              </div>
              <section className="gcp-card">
                <h2>Ready for ads?</h2>
                {checks.map((c) => (
                  <button key={c.text} type="button" className={`gcp-check${c.ok ? ' is-ok' : ''}`} onClick={() => setTab(c.tab)}>
                    <i>{c.ok ? '✓' : '!'}</i>
                    <span>
                      <b>{c.text}</b>
                      {!c.ok && <small>{c.fix}</small>}
                    </span>
                  </button>
                ))}
              </section>
              <p className="gcp-hint">
                Edits are saved as a draft in this browser. <b>Publish</b> puts them on globalcloudshift.com for every visitor.
              </p>
            </>
          )}

          {tab === 'projects' && (
            <>
              {toolbar('Add project')}
              <div className="gcp-grid">
                {data.projects.map((p, i) =>
                  matches(p.name, p.category) ? (
                    <article key={p.id} className="gcp-project">
                      <img src={p.screenshot} alt="" loading="lazy" />
                      <div>
                        <h3>
                          {p.name} {p.featured && <Star size={13} aria-label="Featured" />}
                        </h3>
                        <p>{p.category}</p>
                        {rowActions('projects', i, p, p.name)}
                      </div>
                    </article>
                  ) : null
                )}
              </div>
            </>
          )}

          {tab === 'plans' && (
            <>
              {toolbar('Add plan')}
              <div className="gcp-grid">
                {data.plans.map((p, i) =>
                  matches(p.name, p.subtitle) ? (
                    <article key={p.id} className={`gcp-card gcp-plan${p.featured ? ' is-popular' : ''}`}>
                      {p.featured && <span className="gcp-badge">POPULAR</span>}
                      <h3>{p.name}</h3>
                      <p>{p.subtitle}</p>
                      <strong>
                        {p.price} <small>{p.period}</small>
                      </strong>
                      <p>{p.features.length} features</p>
                      {rowActions('plans', i, p, p.name)}
                    </article>
                  ) : null
                )}
              </div>
            </>
          )}

          {(tab === 'posts' || tab === 'faqs') && (
            <>
              {toolbar(tab === 'posts' ? 'New post' : 'Add FAQ')}
              <div className="gcp-list">
                {tab === 'posts'
                  ? data.posts.map((p, i) =>
                      matches(p.title, p.category) ? (
                        <div key={p.id} className="gcp-row">
                          <div className="gcp-row-media">
                            {p.image && <img src={p.image} alt="" className="gcp-row-thumb" loading="lazy" />}
                            <div>
                              <h3>{p.title}</h3>
                              <p>{p.category} · {p.readTime}</p>
                            </div>
                          </div>
                          {rowActions('posts', i, p, p.title)}
                        </div>
                      ) : null
                    )
                  : data.faqs.map((f, i) =>
                      matches(f.question, f.answer) ? (
                        <div key={f.id} className="gcp-row">
                          <div>
                            <h3>{f.question}</h3>
                            <p>{f.answer}</p>
                          </div>
                          {rowActions('faqs', i, f, f.question)}
                        </div>
                      ) : null
                    )}
              </div>
            </>
          )}

          {tab === 'settings' && (
            <SettingsPanel
              data={data}
              token={token}
              changes={changes}
              notify={notify}
              onToken={(value, remember) => {
                setToken(value);
                storage.set('session', TOKEN_KEY, value || null);
                storage.set('local', TOKEN_KEY, value && remember ? value : null);
              }}
              onImport={update}
              onDiscard={() =>
                setQuestion({
                  text: 'Discard all unpublished changes?',
                  yes: 'Discard',
                  run: () => {
                    commitDraft({ base: LIVE, data: LIVE });
                    notify('Draft discarded');
                  },
                })
              }
            />
          )}
        </main>
      </div>

      {question && <Confirm question={question} onClose={() => setQuestion(null)} />}
      {editing && <Editor editing={editing} data={data} onClose={() => setEditing(null)} onSave={saveItem} />}
      {toast && <div className={`gcp-toast${toast.bad ? ' is-bad' : ''}`} role="alert">{toast.text}</div>}
    </div>
  );
}

interface Question {
  text: string;
  yes: string;
  run: () => void;
}

/* An in-page dialog: browsers can silently block window.confirm, which makes buttons look dead. */
function Confirm({ question, onClose }: { question: Question; onClose: () => void }) {
  return (
    <div className="gcp-overlay gcp-confirm" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="gcp-card" role="alertdialog" aria-modal="true" aria-label={question.text}>
        <p>{question.text}</p>
        <div className="gcp-row-buttons">
          <button type="button" className="gcp-btn gcp-btn-ghost" autoFocus onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="gcp-btn gcp-btn-danger"
            onClick={() => {
              onClose();
              question.run();
            }}
          >
            {question.yes}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="gcp-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Editor({ editing, data, onClose, onSave }: { editing: Editing; data: Content; onClose: () => void; onSave: (next: Editing) => void }) {
  const [item, setItem] = useState<Record<string, any>>(() => ({
    ...editing.item,
    ...(editing.key === 'posts' ? { body: editing.item.content.join('\n\n') } : {}),
    ...(editing.key === 'plans' ? { list: editing.item.features.join('\n') } : {}),
  }));
  const [error, setError] = useState('');
  const initial = useRef(item);

  const set = (field: string, value: unknown) => setItem((prev) => ({ ...prev, [field]: value }));
  const [leaving, setLeaving] = useState(false);
  const close = () => (same(initial.current, item) ? onClose() : setLeaving(true));
  const bind = (field: string) => ({
    value: (item[field] ?? '') as string,
    onChange: (e: { target: { value: string } }) => set(field, e.target.value),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const clean: Record<string, any> = Object.fromEntries(
      Object.entries(item).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
    );
    const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);
    const required: Record<Editing['key'], string[]> = {
      projects: ['name', 'category', 'url', 'screenshot'],
      plans: ['name', 'price', 'period', 'list'],
      posts: ['title', 'excerpt'],
      faqs: ['question', 'answer'],
    };
    const missing = required[editing.key].find((f) => !clean[f] || clean[f] === '₹');
    if (missing) return setError(`Please fill in: ${missing === 'list' ? 'features' : missing}`);

    if (editing.key === 'projects') {
      const url = /^https?:\/\//i.test(clean.url) ? clean.url : `https://${clean.url}`;
      try {
        if (!new URL(url).hostname.includes('.')) throw new Error();
      } catch {
        return setError('Website link looks wrong. Example: https://example.com');
      }
      clean.url = url;
      clean.id ||= uniqueId(slugify(clean.name), data.projects);
    }
    if (editing.key === 'plans') {
      clean.features = [...new Set(lines(clean.list))];
      delete clean.list;
      clean.id ||= uniqueId(slugify(clean.name), data.plans);
    }
    if (editing.key === 'posts') {
      clean.content = clean.body ? lines(clean.body) : [clean.excerpt];
      delete clean.body;
      const words = clean.content.join(' ').split(/\s+/).length;
      clean.readTime ||= `${Math.max(1, Math.round(words / 200))} min read`;
      clean.id ||= uniqueId(slugify(clean.title), data.posts);
    }
    if (editing.key === 'faqs') clean.id ||= uniqueId(`faq-${Date.now()}`, data.faqs);

    onSave({ ...editing, item: clean } as Editing);
  };

  const noun = { projects: 'project', plans: 'plan', posts: 'post', faqs: 'FAQ' }[editing.key];

  return (
    <div className="gcp-overlay" onKeyDown={(e) => e.key === 'Escape' && close()}>
      <form className="gcp-drawer" onSubmit={submit} noValidate role="dialog" aria-modal="true" aria-label={`${editing.isNew ? 'Add' : 'Edit'} ${noun}`}>
        <div className="gcp-drawer-head">
          <h2>{editing.isNew ? 'Add' : 'Edit'} {noun}</h2>
          <button type="button" className="gcp-icon" onClick={close} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="gcp-drawer-body">
          {editing.key === 'projects' && (
            <>
              <label className="gcp-drop">
                {item.screenshot ? <img src={item.screenshot} alt="Screenshot preview" /> : <span><Upload size={20} /> Upload screenshot</span>}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) compressImage(file).then((s) => set('screenshot', s), (err: Error) => setError(err.message));
                  }}
                />
              </label>
              <Field label="Project name"><input autoFocus {...bind('name')} /></Field>
              <Field label="Category" hint="Words like E-commerce, Architecture or Luxury decide the home page filter.">
                <input list="gcp-categories" {...bind('category')} />
              </Field>
              <datalist id="gcp-categories">
                {['E-commerce Store', 'Business Website', 'Architecture & Interiors', 'Luxury & Lifestyle', 'Portfolio'].map((c) => <option key={c} value={c} />)}
              </datalist>
              <Field label="Website link"><input inputMode="url" {...bind('url')} /></Field>
              <label className="gcp-toggle">
                <input type="checkbox" checked={Boolean(item.featured)} onChange={(e) => set('featured', e.target.checked)} /> Highlight this project
              </label>
            </>
          )}

          {editing.key === 'plans' && (
            <>
              <Field label="Plan name"><input autoFocus {...bind('name')} /></Field>
              <Field label="Who is it for?"><input {...bind('subtitle')} /></Field>
              <div className="gcp-two">
                <Field label="Price"><input {...bind('price')} /></Field>
                <Field label="Period"><input {...bind('period')} /></Field>
              </div>
              <Field label="Features (one per line)"><textarea rows={7} {...bind('list')} /></Field>
              <label className="gcp-toggle">
                <input type="checkbox" checked={Boolean(item.featured)} onChange={(e) => set('featured', e.target.checked)} /> Mark as Popular
              </label>
              <p className="gcp-hint">The WhatsApp message uses this name and price. Also check the FAQ and About text if you change prices.</p>
            </>
          )}

          {editing.key === 'posts' && (
            <>
              <label className="gcp-drop">
                {item.image ? <img src={item.image} alt="Cover preview" /> : <span><Upload size={20} /> Upload blog cover image</span>}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) compressImage(file).then((s) => set('image', s), (err: Error) => setError(err.message));
                  }}
                />
              </label>
              <Field label="Title"><input autoFocus {...bind('title')} /></Field>
              <div className="gcp-two">
                <Field label="Category"><input {...bind('category')} /></Field>
                <Field label="Date"><input {...bind('date')} /></Field>
              </div>
              <Field label="Short summary"><textarea rows={3} {...bind('excerpt')} /></Field>
              <Field label="Full article (new line = new paragraph)"><textarea rows={12} {...bind('body')} /></Field>
            </>
          )}

          {editing.key === 'faqs' && (
            <>
              <Field label="Question"><input autoFocus {...bind('question')} /></Field>
              <Field label="Answer"><textarea rows={6} {...bind('answer')} /></Field>
            </>
          )}
        </div>

        <div className="gcp-drawer-foot">
          {error && <p className="gcp-error" role="alert">{error}</p>}
          <button type="button" className="gcp-btn gcp-btn-ghost" onClick={close}>Cancel</button>
          <button type="submit" className="gcp-btn gcp-btn-primary">Save to draft</button>
        </div>
      </form>
      {leaving && <Confirm question={{ text: 'Close without saving?', yes: 'Close', run: onClose }} onClose={() => setLeaving(false)} />}
    </div>
  );
}

interface SettingsProps {
  data: Content;
  token: string;
  changes: number;
  notify: (text: string, bad?: boolean) => void;
  onToken: (value: string, remember: boolean) => void;
  onImport: (sections: Partial<Content>) => void;
  onDiscard: () => void;
}

function SettingsPanel({ data, token, changes, notify, onToken, onImport, onDiscard }: SettingsProps) {
  const [value, setValue] = useState('');
  const [remember, setRemember] = useState(false);

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'globalcloudshift-backup.json';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="gcp-stack">
      <section className="gcp-card">
        <h2>Publishing (GitHub)</h2>
        {token ? (
          <>
            <p>Connected. Publish commits to <b>{REPO}</b>.</p>
            <button type="button" className="gcp-btn gcp-btn-ghost" onClick={() => onToken('', false)}>Disconnect</button>
          </>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onToken(value.trim(), remember);
              setValue('');
            }}
          >
            <ol>
              <li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">GitHub → new fine-grained token</a></li>
              <li>Repository access: <b>Only select repositories → aura-studio</b></li>
              <li>Permissions: <b>Contents → Read and write</b></li>
              <li>Copy the token and paste it here</li>
            </ol>
            <Field label="GitHub token"><input type="password" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} required /></Field>
            <label className="gcp-toggle">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember on this device (only your own computer)
            </label>
            <button type="submit" className="gcp-btn gcp-btn-dark">Connect</button>
          </form>
        )}
      </section>

      <section className="gcp-card">
        <h2>Backup</h2>
        <div className="gcp-row-buttons">
          <button type="button" className="gcp-btn gcp-btn-dark" onClick={exportBackup}><Download size={15} /> Export</button>
          <label className="gcp-btn gcp-btn-ghost">
            <Upload size={15} /> Import
            <input
              type="file"
              accept="application/json"
              hidden
              onChange={async (e) => {
                const input = e.target;
                const file = input.files?.[0];
                if (!file) return;
                try {
                  const sections = readSections(JSON.parse(await file.text()));
                  if (!Object.keys(sections).length) throw new Error();
                  onImport(sections);
                  notify(`Imported to draft: ${Object.keys(sections).join(', ')}`);
                } catch {
                  notify('This is not a valid backup file.', true);
                }
                input.value = '';
              }}
            />
          </label>
          <button type="button" className="gcp-btn gcp-btn-ghost" disabled={!changes} onClick={onDiscard}>Discard draft</button>
        </div>
      </section>
    </div>
  );
}
