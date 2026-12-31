import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen, Check, CreditCard, Eye, FileText, GalleryHorizontalEnd, HelpCircle, House, ImageIcon, LogOut, Monitor, PanelTop, Phone, Rocket, Smartphone, Undo2, X,
} from 'lucide-react';
import { fingerprint } from '../lib/fingerprint';
import { Mark } from '../components/Mark';
import { findProblems, KEYS, listChanges, loadDraft, saveDraft, setAt, tidy, type ChangeLine, type Content, type Draft, type Path } from './store';
import { publish } from './publish';
import { AdminContext } from './ui';
import { Blog, Contact, Homepage, Pages, Plans, Publishing, Questions, Samples, Start, Websites } from './sections';
import './admin.css';

const ADMIN_PASS = 'Portfolio2026';
const AUTH_KEY = 'aura_admin_unlocked';
const TOKEN_KEY = 'gcs_github_token';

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
  ['publishing', 'Publishing', Rocket, '/', 'hero'],
] as const;

const store = (area: () => Storage) => ({
  get: (k: string) => { try { return area().getItem(k); } catch { return null; } },
  set: (k: string, v: string | null) => { try { if (v === null) area().removeItem(k); else area().setItem(k, v); } catch { /* storage off */ } },
});
const session = store(() => sessionStorage);
const local = store(() => localStorage);

export function AdminPage({ onNavigateHome }: { onNavigateHome: () => void }) {
  const [open, setOpen] = useState(() => session.get(AUTH_KEY) === 'true');
  const [password, setPassword] = useState('');
  const [wrong, setWrong] = useState(false);
  if (open) return <Console onExit={() => { session.set(AUTH_KEY, null); session.set(TOKEN_KEY, null); setPassword(''); setOpen(false); }} />;
  return (
    <main className="gcp-login">
      <Mark className="gcp-login-mark" />
      <form onSubmit={(e) => {
        e.preventDefault();
        if (password !== ADMIN_PASS) return setWrong(true);
        session.set(AUTH_KEY, 'true');
        setOpen(true);
      }}>
        <h1>Edit your site</h1>
        <div className="gcp-field">
          <label htmlFor="pass">Password</label>
          <input id="pass" type="password" autoComplete="current-password" autoFocus required aria-invalid={wrong} aria-describedby="pass-err" value={password} onChange={(e) => { setPassword(e.target.value); setWrong(false); }} />
          <small id="pass-err" className="is-bad" role="alert">{wrong && 'That password is not right. Check capital letters.'}</small>
        </div>
        <button type="submit" className="gcp-btn is-main">Open</button>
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

function Console({ onExit }: { onExit: () => void }) {
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [past, setPast] = useState<Content[]>([]);
  const [tab, setTab] = useState<string>('start');
  const [view, setView] = useState<{ page: string; part: string }>({ page: '/', part: 'hero' });
  const [token, setToken] = useState(() => session.get(TOKEN_KEY) ?? local.get(TOKEN_KEY) ?? '');
  const [toast, setToast] = useState<{ text: string; bad: boolean } | null>(null);
  const [review, setReview] = useState(false);
  const [peek, setPeek] = useState(false);
  const timer = useRef(0);
  const last = useRef({ key: '', at: 0 });
  const pane = useRef<HTMLDivElement>(null);

  const { data } = draft;
  const changes = useMemo(() => listChanges(draft), [draft]);
  const problems = useMemo(() => findProblems(data), [data]);

  const say = useCallback((text: string, bad = false) => {
    clearTimeout(timer.current);
    setToast({ text, bad });
    timer.current = window.setTimeout(() => setToast(null), bad ? 8000 : 4000);
  }, []);

  const write = useCallback((next: Draft) => {
    setDraft(next);
    if (!saveDraft(next)) say('This browser is out of space. Publish now, or changes are lost when you close it.', true);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key === 's') { e.preventDefault(); if (changes.length) setReview(true); }
      const typing = (e.target as HTMLElement).matches?.('input, textarea');
      if (e.key === 'z' && !e.shiftKey && !typing) { e.preventDefault(); undo(); }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [changes.length, undo]);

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
          <button type="button" className="gcp-exit" onClick={onExit}><LogOut size={19} aria-hidden="true" />Sign out</button>
        </nav>

        <div className="gcp-edit">
          <header className="gcp-top">
            <h1>{label}</h1>
            <button type="button" className="gcp-btn is-quiet" disabled={!past.length} onClick={undo} aria-label="Undo"><Undo2 size={18} /><span>Undo</span></button>
            <button type="button" className="gcp-btn is-go" disabled={!changes.length} onClick={() => setReview(true)}>{changes.length ? `Publish ${changes.length}` : 'All live'}</button>
          </header>
          <div ref={pane} className="gcp-pane">
            <div key={tab}>
              {tab === 'start' && <Start count={changes.length} problems={problems} connected={!!token} go={go} />}
              {tab === 'home' && <Homepage />}
              {tab === 'samples' && <Samples />}
              {tab === 'sites' && <Websites />}
              {tab === 'plans' && <Plans />}
              {tab === 'blog' && <Blog />}
              {tab === 'faqs' && <Questions />}
              {tab === 'pages' && <Pages />}
              {tab === 'contact' && <Contact />}
              {tab === 'publishing' && (
                <Publishing token={token} count={changes.length}
                  onToken={(v, remember) => { setToken(v); session.set(TOKEN_KEY, v || null); local.set(TOKEN_KEY, v && remember ? v : null); }}
                  onLoad={(c, from) => { replace({ ...data, ...c }); say(`${from} is in your draft. Look it over, then publish.`); }}
                  onDiscard={() => { replace(draft.base); say('Changes thrown away. Press Undo to bring them back.'); }} />
              )}
            </div>
          </div>
        </div>

        <Preview data={data} page={view.page} part={view.part} shown={peek} />
        <button type="button" className="gcp-peek" aria-pressed={peek} onClick={() => setPeek(!peek)}>{peek ? <X size={20} /> : <Eye size={20} />}{peek ? 'Back to editing' : 'Preview'}</button>

        {review && (
          <Review changes={changes} problems={problems.map((p) => p.text)} token={token} onClose={() => setReview(false)}
            onConnect={() => { setReview(false); go('publishing'); }}
            send={async () => {
              const names = [...new Set(changes.map((c) => c.section))].join(', ');
              const done = await publish(token, { ...draft, data: nameNewItems(data) }, `update ${names}`);
              setPast([]);
              write({ base: done, data: done, publishedAt: Date.now() });
              return fingerprint(KEYS.map((k) => done[k]));
            }} />
        )}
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
        <p>Your draft, as visitors will see it</p>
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

const SECTION: Record<keyof Content, string> = { site: 'Text and photos', projects: 'Websites', plans: 'Plans', posts: 'Blog', faqs: 'Questions', terms: 'Terms' };

function Value({ v }: { v: unknown }) {
  if (typeof v === 'string' && (v.startsWith('data:image/') || /^\/.+\.(webp|jpe?g|png)$/.test(v))) return <img src={v} alt="" />;
  const text = Array.isArray(v) ? v.join(', ') : String(v ?? '');
  return <>{text.length > 160 ? `${text.slice(0, 160)}…` : text || 'empty'}</>;
}

type Phase = 'review' | 'sending' | 'waiting' | 'live' | 'slow';

function Review({ changes, problems, token, send, onClose, onConnect }: {
  changes: ChangeLine[]; problems: string[]; token: string; send: () => Promise<string>; onClose: () => void; onConnect: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<Phase>('review');
  const [error, setError] = useState('');
  // The list empties once it is published, so keep what was sent.
  const [list] = useState(changes);
  const gone = useRef(false);
  useEffect(() => { gone.current = false; dialog.current!.showModal(); return () => { gone.current = true; }; }, []);

  const start = async () => {
    setError('');
    setPhase('sending');
    try {
      const want = await send();
      setPhase('waiting');
      const until = Date.now() + 5 * 60 * 1000;
      while (!gone.current && Date.now() < until) {
        await new Promise((r) => setTimeout(r, 4000));
        const now = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' }).then((r) => r.json()).catch(() => null);
        if (now?.content === want) return setPhase('live');
      }
      setPhase('slow');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Publishing did not work. Try again.');
      setPhase('review');
    }
  };

  const steps: [Phase, string][] = [['sending', 'Saving your changes'], ['waiting', 'Hostinger is updating the site, about a minute'], ['live', 'Live for every visitor']];
  const at = steps.findIndex(([p]) => p === phase);
  return (
    <dialog ref={dialog} className="gcp-review" onClose={onClose} onCancel={(e) => { if (phase === 'sending') e.preventDefault(); }} aria-labelledby="review-title">
      <header>
        <h2 id="review-title">{phase === 'live' ? 'It is live' : phase === 'review' ? `Publish ${list.length} change${list.length === 1 ? '' : 's'}?` : phase === 'slow' ? 'Saved, still updating' : 'Publishing'}</h2>
        {phase !== 'sending' && <button type="button" className="gcp-icon" aria-label="Close" onClick={onClose}><X size={20} /></button>}
      </header>
      {phase === 'review' ? (
        <>
          <ul className="gcp-diff">
            {list.map((c, i) => (
              <li key={i}>
                <small>{SECTION[c.section]}</small>
                <b>{c.where}{c.note && <em data-kind={c.note}>{c.note}</em>}</b>
                {!c.note && <p><del><Value v={c.before} /></del><ins><Value v={c.after} /></ins></p>}
              </li>
            ))}
          </ul>
          <footer>
            {(error || problems.length > 0) && <p className="is-bad" role="alert">{error || problems.slice(0, 3).join(' ')}</p>}
            {token
              ? <button type="button" className="gcp-btn is-go" disabled={problems.length > 0} onClick={start}>Publish now</button>
              : <button type="button" className="gcp-btn is-go" onClick={onConnect}>Connect GitHub first</button>}
            <button type="button" className="gcp-btn is-quiet" onClick={onClose}>Keep editing</button>
          </footer>
        </>
      ) : phase === 'slow' ? (
        <footer><p>Your changes are saved on GitHub, but the site has not picked them up yet. Check globalcloudshift.com in a few minutes. If it is still old, look at the last deployment in Hostinger.</p><button type="button" className="gcp-btn is-main" onClick={onClose}>Close</button></footer>
      ) : (
        <>
          <ol className="gcp-progress" aria-live="polite">
            {steps.map(([p, text], i) => <li key={p} data-state={i < at || phase === 'live' ? 'done' : i === at ? 'now' : 'next'}><i>{(i < at || phase === 'live') && <Check size={18} />}</i>{text}</li>)}
          </ol>
          <footer>
            {phase === 'live' ? <a className="gcp-btn is-main" href="/" target="_blank" rel="noopener noreferrer">Open the website</a> : <p>You can close this. It carries on by itself once saved.</p>}
          </footer>
        </>
      )}
    </dialog>
  );
}

