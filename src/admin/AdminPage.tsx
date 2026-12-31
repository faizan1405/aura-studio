import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen, CreditCard, Eye, FileText, GalleryHorizontalEnd, HelpCircle, House, ImageIcon, LogOut, Monitor, PanelTop, Phone, Settings as Gear, Smartphone, Undo2, X,
} from 'lucide-react';
import { Mark } from '../components/Mark';
import { complete } from '../data/content';
import * as api from './api';
import { countChanges, findProblems, loadDraft, saveDraft, setAt, tidy, type Content, type Draft, type Path } from './store';
import { AdminContext } from './ui';
import { Blog, Contact, Homepage, Pages, Plans, Questions, Samples, Settings, Start, Websites } from './sections';
import './admin.css';

/** id, label, icon, page and part of the site the preview opens with. */
const TABS = [
  ['start', 'Start', House, '/', 'hero'],
  ['home', 'Homepage', PanelTop, '/', 'hero'],
  ['samples', 'Sample sites', ImageIcon, '/', 'change'],
  ['sites', 'Websites', GalleryHorizontalEnd, '/', 'reel'],
  ['plans', 'Plans', CreditCard, '/pricing', ''],
  ['blog', 'Blog', BookOpen, '/blog', ''],
  ['faqs', 'Questions', HelpCircle, '/faq', ''],
  ['pages', 'Other pages', FileText, '/about', ''],
  ['contact', 'Contact', Phone, '/', 'foot'],
  ['settings', 'Settings', Gear, '/', 'hero'],
] as const;

export function AdminPage({ onNavigateHome }: { onNavigateHome: () => void }) {
  const [me, setMe] = useState<api.Me | null>(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  const open = useCallback(async (first: () => Promise<unknown> = async () => {}) => {
    setBusy(true);
    try {
      await first();
      const now = await api.me();
      setMe(now.in ? now : null);
      if (now.in) setPassword('');
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }, []);
  useEffect(() => { open(); }, [open]);

  if (me) return <Console me={me} onExit={(why = '') => { api.logout().catch(() => {}); setError(why); setMe(null); }} />;
  return (
    <main className="gcp-login">
      <Mark className="gcp-login-mark" />
      <form onSubmit={(e) => { e.preventDefault(); setError(''); open(() => api.login(password)); }}>
        <h1>Edit your site</h1>
        <div className="gcp-field">
          <label htmlFor="pass">Password</label>
          <input id="pass" type="password" autoComplete="current-password" autoFocus required aria-invalid={!!error} aria-describedby="pass-err" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} />
          <small id="pass-err" className="is-bad" role="alert">{error}</small>
        </div>
        <button type="submit" className="gcp-btn is-main" disabled={busy}>{busy ? 'One moment…' : 'Open'}</button>
        <button type="button" className="gcp-btn is-quiet" onClick={onNavigateHome}>Back to the website</button>
      </form>
    </main>
  );
}

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60);

/** New items get a readable id (it becomes the blog link) just before they go online. */
function nameNewItems(c: Content): Content {
  const renamed = new Map<string, string>();
  const out: any = { ...c };
  for (const key of ['projects', 'plans', 'posts', 'faqs', 'terms'] as const) {
    const taken = new Set((c[key] as { id: string }[]).map((i) => i.id));
    out[key] = (c[key] as any[]).map((i) => {
      if (!i.id.startsWith('new-')) return i;
      const root = slug(i.name ?? i.title ?? i.question ?? '') || key;
      let id = root;
      for (let n = 2; taken.has(id); n++) id = `${root}-${n}`;
      taken.add(id);
      renamed.set(i.id, id);
      return { ...i, id };
    });
  }
  if (renamed.size) out.site = setAt(c.site, ['home', 'faqPicks'], c.site.home.faqPicks.map((p) => renamed.get(p) ?? p));
  return out;
}

function Console({ me, onExit }: { me: api.Me; onExit: (why?: string) => void }) {
  const [draft, setDraft] = useState<Draft>(() => loadDraft(complete(me.content)));
  const [rev, setRev] = useState(me.rev);
  const [leaked, setLeaked] = useState(me.leaked);
  const [saving, setSaving] = useState(false);
  const [past, setPast] = useState<Content[]>([]);
  const [tab, setTab] = useState<string>('start');
  const [view, setView] = useState<{ page: string; part: string }>({ page: '/', part: 'hero' });
  const [toast, setToast] = useState<{ text: string; bad: boolean } | null>(null);
  const [peek, setPeek] = useState(false);
  const timer = useRef(0);
  const last = useRef({ key: '', at: 0 });
  const pane = useRef<HTMLDivElement>(null);

  const { data } = draft;
  const count = useMemo(() => countChanges(draft), [draft]);
  const problems = useMemo(() => findProblems(data), [data]);

  const say = useCallback((text: string, bad = false) => {
    clearTimeout(timer.current);
    setToast({ text, bad });
    timer.current = window.setTimeout(() => setToast(null), bad ? 8000 : 4000);
  }, []);

  const write = useCallback((next: Draft) => {
    setDraft(next);
    if (!saveDraft(next)) say('This browser is out of space. Save now, or changes are lost when you close it.', true);
  }, [say]);

  const replace = useCallback((next: Content, key = '') => {
    // Typing in one field is one step of undo.
    const now = Date.now();
    if (!key || key !== last.current.key || now - last.current.at > 1500) setPast((p) => [...p.slice(-49), draft.data]);
    last.current = { key, at: now };
    write({ ...draft, data: tidy(next) });
  }, [draft, write]);

  const set = useCallback((path: Path, value: unknown) => replace(setAt(draft.data, path, value), path.length > 1 ? path.join('/') : ''), [draft, replace]);
  const look = useCallback((page: string, part = '') => setView((v) => (v.page === page && v.part === part ? v : { page, part })), []);

  const undo = useCallback(() => {
    if (!past.length) return;
    last.current = { key: '', at: 0 };
    write({ ...draft, data: past[past.length - 1] });
    setPast(past.slice(0, -1));
  }, [draft, past, write]);

  const go = (id: string) => {
    const t = TABS.find(([i]) => i === id)!;
    setTab(id);
    look(t[3], t[4]);
    setPeek(false);
    pane.current?.scrollTo(0, 0);
  };

  const save = async () => {
    if (saving || !count) return;
    if (problems.length) { go(problems[0].tab); return say(problems[0].text, true); }
    setSaving(true);
    try {
      const done = await api.save(draft.base, nameNewItems(data), rev);
      setRev(done.rev);
      setPast([]);
      write({ base: done.content, data: done.content });
      say('Saved. Your website shows it now.');
    } catch (e) {
      if (e instanceof api.ApiError && e.status === 401) return onExit('You were signed out. Sign in, your changes are still here.');
      say((e as Error).message, true);
    }
    setSaving(false);
  };
  const saveNow = useRef(save);
  saveNow.current = save;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key === 's') { e.preventDefault(); saveNow.current(); }
      const typing = (e.target as HTMLElement).matches?.('input, textarea');
      if (e.key === 'z' && !e.shiftKey && !typing) { e.preventDefault(); undo(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [undo]);

  const label = TABS.find(([i]) => i === tab)![1];
  return (
    <AdminContext.Provider value={{ data, set, look, say }}>
      <div className="gcp-app" data-peek={peek}>
        <nav className="gcp-rail" aria-label="Admin">
          <Mark className="gcp-rail-mark" mono />
          {TABS.map(([id, text, Icon]) => (
            <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
              <Icon size={19} aria-hidden="true" />{text}
              {problems.some((p) => p.tab === id) && <i aria-label="needs fixing" />}
            </button>
          ))}
          <button type="button" className="gcp-exit" onClick={() => onExit()}><LogOut size={19} aria-hidden="true" />Sign out</button>
        </nav>

        <div className="gcp-edit">
          <header className="gcp-top">
            <h1>{label}</h1>
            <button type="button" className="gcp-btn is-quiet" disabled={!past.length || saving} onClick={undo} aria-label="Undo"><Undo2 size={18} /><span>Undo</span></button>
            <button type="button" className="gcp-btn is-go" disabled={!count || saving} onClick={save}>{saving ? 'Saving…' : count ? 'Save' : 'Saved'}</button>
          </header>
          <div ref={pane} className="gcp-pane" inert={saving}>
            <div key={tab}>
              {tab === 'start' && <Start count={count} problems={problems} leaked={leaked} go={go} />}
              {tab === 'home' && <Homepage />}
              {tab === 'samples' && <Samples />}
              {tab === 'sites' && <Websites />}
              {tab === 'plans' && <Plans />}
              {tab === 'blog' && <Blog />}
              {tab === 'faqs' && <Questions />}
              {tab === 'pages' && <Pages />}
              {tab === 'contact' && <Contact />}
              {tab === 'settings' && (
                <Settings count={count} rev={rev} onPassword={() => setLeaked(false)}
                  onLoad={(c, from) => { replace({ ...data, ...c }); say(`${from} is in the preview. Press Save to put it on your website.`); }}
                  onDiscard={() => { replace(draft.base); say('Changes thrown away. Press Undo to bring them back.'); }} />
              )}
            </div>
          </div>
        </div>

        <Preview data={data} page={view.page} part={view.part} shown={peek} />
        <button type="button" className="gcp-peek" aria-pressed={peek} onClick={() => setPeek(!peek)}>{peek ? <X size={20} /> : <Eye size={20} />}{peek ? 'Back to editing' : 'Preview'}</button>

        <div className={`gcp-toast${toast?.bad ? ' is-bad' : ''}`} role="status" data-on={!!toast}>{toast?.text}</div>
      </div>
    </AdminContext.Provider>
  );
}

/** The real website in a frame, drawing the draft instead of the published content. */
function Preview({ data, page, part, shown }: { data: Content; page: string; part: string; shown: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [phone, setPhone] = useState(true);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const ro = new ResizeObserver(([{ contentRect: r }]) => {
      // Hidden on phones until asked for. Keep the last real size, so the site never thinks its screen is 0 px tall.
      if (r.height > 0) setSize({ w: r.width, h: r.height });
    });
    ro.observe(box.current!);
    const onReady = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.type === 'gcs-ready') setReady(true); };
    addEventListener('message', onReady);
    return () => { ro.disconnect(); removeEventListener('message', onReady); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => frame.current?.contentWindow?.postMessage({ type: 'gcs-draft', content: data, page, part, size: `${phone}${shown}` }, location.origin), 120);
    return () => clearTimeout(t);
  }, [ready, data, page, part, phone, shown]);

  const W = phone ? 390 : 1280;
  const scale = size.w ? Math.min(1, size.w / W, phone ? size.h / 700 : 1) : 1;
  const H = phone ? Math.min(844, size.h / scale) : size.h / scale;
  return (
    <aside className="gcp-view" aria-label="Preview" data-shown={shown}>
      <div className="gcp-view-top">
        <p>How your website will look</p>
        <div className="gcp-pick" role="group" aria-label="Preview size">
          <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone size={17} aria-hidden="true" />Phone</button>
          <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor size={17} aria-hidden="true" />Computer</button>
        </div>
      </div>
      <div ref={box} className="gcp-stage" data-phone={phone}>
        <div className="gcp-screen" style={{ width: W * scale, height: H * scale }}>
          {size.h > 0 && <iframe ref={frame} title="Website preview" src="/?draft=1" style={{ width: W, height: H, transform: `scale(${scale})` }} />}
        </div>
      </div>
    </aside>
  );
}
