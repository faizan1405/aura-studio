import { useEffect, useState } from 'react';
import { Copy, Download, Star, Upload } from 'lucide-react';
import type { ArticleItem, FaqItem, PricingPlan, ProjectItem, TermItem } from '../data/content';
import { KINDS, type Kind } from '../components/Mock';
import { listVersions, readVersion, checkToken, REPO, type Version } from './publish';
import { getAt, readBackup, showPhone, type Content, type Path, type Problem } from './store';
import { Collection, Group, Lines, Picture, Text, useAdmin } from './ui';

const KIND_IDS = Object.keys(KINDS) as Kind[];
const HOME: Path = ['site', 'home'];

/* ---- Start ---- */

export function Start({ count, problems, connected, go }: { count: number; problems: Problem[]; connected: boolean; go: (tab: string) => void }) {
  const { data, say } = useAdmin();
  const [lead, setLead] = useState('');
  const [kind, setKind] = useState<Kind>('store');
  const name = lead.trim();
  const link = `https://globalcloudshift.com/?for=${encodeURIComponent(name)}&type=${kind}`;
  const message = `Hi! Aapke business ke liye ek sample website banayi hai, apne naam ke saath dekhiye:\n${link}`;
  const jobs: [string, string, string][] = [
    ['plans', 'Change a price', data.plans.map((p) => p.price).join(', ')],
    ['home', 'Edit the homepage', data.site.home.headline],
    ['sites', 'Add or reorder websites', `${data.projects.length} on the Work page`],
    ['samples', 'Swap a sample photo', 'Store, business and portfolio'],
    ['blog', 'Write a post', `${data.posts.length} posts`],
    ['contact', 'Change the WhatsApp number', showPhone(data.site.contact.whatsapp)],
  ];
  return (
    <>
      <div className={`gcp-state${problems.length ? ' is-stop' : count ? ' is-wait' : ''}`}>
        <h2>{problems.length ? 'Fix this before publishing' : count ? `${count} change${count > 1 ? 's' : ''} not published yet` : 'Everything is live'}</h2>
        {problems.length
          ? <ul>{problems.slice(0, 5).map((p) => <li key={p.text}><button type="button" onClick={() => go(p.tab)}>{p.text}</button></li>)}</ul>
          : <p>{count ? 'Only you can see them. Press Publish when they look right.' : 'What you see in the preview is what visitors see.'}</p>}
        {!connected && <button type="button" className="gcp-btn is-main" onClick={() => go('publishing')}>Connect GitHub to publish</button>}
      </div>
      <ul className="gcp-jobs">
        {jobs.map(([tab, title, now]) => <li key={tab}><button type="button" onClick={() => go(tab)}><b>{title}</b><small>{now}</small></button></li>)}
      </ul>
      <section className="gcp-group">
        <h2>Link for a lead</h2>
        <p className="gcp-note">The site opens with their business name already on it.</p>
        <div className="gcp-field"><label htmlFor="lead">Business name</label><input id="lead" maxLength={28} value={lead} placeholder="Sharma Dental" onChange={(e) => setLead(e.target.value)} /></div>
        <div className="gcp-pick" role="group" aria-label="Kind of website">
          {KIND_IDS.map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{KINDS[k].label}</button>)}
        </div>
        <button type="button" className="gcp-btn is-main" disabled={!name} onClick={() => navigator.clipboard.writeText(message).then(() => say('Message copied. Paste it in WhatsApp.'), () => say('Your browser blocked copying.', true))}><Copy size={17} />Copy WhatsApp message</button>
      </section>
    </>
  );
}

/* ---- Homepage ---- */

const Pair = ({ path, n }: { path: Path; n: number }) => (
  <div className="gcp-pair">
    <Text path={[...path, 'title']} label={`${n}. Heading`} />
    <Text path={[...path, 'body']} label="Text" rows={3} />
  </div>
);

export function Homepage() {
  const { data } = useAdmin();
  return (
    <>
      <Group title="First screen" part="hero">
        <Text path={[...HOME, 'headline']} label="Headline" hint="Short works best: 3 to 6 words." />
        <Text path={[...HOME, 'intro']} label="Text under it" rows={3} hint="{price} becomes the price of your first plan." />
      </Group>
      {data.site.home.steps.map((_, i) => (
        <Group key={i} title={['While the window opens', 'Then', 'And then'][i]} part={`step${i + 1}`}>
          <Text path={[...HOME, 'steps', i, 'title']} label="Heading" />
          <Text path={[...HOME, 'steps', i, 'body']} label="Text" rows={3} />
        </Group>
      ))}
      <Group title="Try it with your name" part="try"><Text path={[...HOME, 'tryTitle']} label="Heading" /></Group>
      <Group title="Websites that slide past" note="The websites themselves are under Websites." part="reel"><Text path={[...HOME, 'workTitle']} label="Heading" /></Group>
      <Group title="Message demo" note="The chat lines are under Sample sites." part="change">
        <Text path={[...HOME, 'changeTitle']} label="Heading" />
        <Text path={[...HOME, 'changeText']} label="Text" rows={2} hint="{name} becomes the visitor's business name." />
      </Group>
      <Group title="Plans" part="pricing-home">
        <Text path={[...HOME, 'plansTitle']} label="Heading" />
        <Text path={[...HOME, 'plansNote']} label="Note below the plans" rows={4} hint="{phone} becomes your WhatsApp number." />
      </Group>
      <Group title="Customer calculator" part="worth"><Text path={[...HOME, 'worthTitle']} label="Heading" /></Group>
      <Group title="From message to live site" part="journey">
        <Text path={[...HOME, 'journeyTitle']} label="Heading" />
        {data.site.home.journey.map((_, i) => <Pair key={i} path={[...HOME, 'journey', i]} n={i + 1} />)}
      </Group>
      <Group title="Questions" note="Pick which ones show with the star under Questions." part="asks"><Text path={[...HOME, 'faqTitle']} label="Heading" /></Group>
      <Group title="Bottom of every page" part="foot"><Text path={[...HOME, 'footerTitle']} label="Heading" rows={2} /></Group>
    </>
  );
}

/* ---- Sample sites ---- */

function Words({ path }: { path: Path }) {
  const { data, set } = useAdmin();
  const now = getAt(data, path);
  return (
    <div className="gcp-field">
      <span className="gcp-label">Words on this photo</span>
      <div className="gcp-pick" role="group" aria-label="Words on this photo">
        <button type="button" aria-pressed={now === 'dark'} onClick={() => set(path, 'dark')}>Dark, for a light photo</button>
        <button type="button" aria-pressed={now !== 'dark'} onClick={() => set(path, 'white')}>White, for a dark photo</button>
      </div>
    </div>
  );
}

export function Samples() {
  const [kind, setKind] = useState<Kind>('store');
  const at: Path = ['site', 'samples', kind];
  return (
    <>
      <p className="gcp-note">The pretend websites visitors see their own name on.</p>
      <div className="gcp-pick" role="group" aria-label="Sample site">
        {KIND_IDS.map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{KINDS[k].label}</button>)}
      </div>
      <div key={kind}>
        <Group title="The site" part="change">
          <Picture path={[...at, 'photo']} label="Photo" width={1024} hint="Wide picture. Keep the left side plain so the name is readable." />
          <Words path={[...at, 'words']} />
          <Text path={[...at, 'sample']} label="Pretend business name" hint="Shows until a visitor types their own." />
          <Text path={[...at, 'line']} label="Line under the name" />
          <Text path={[...at, 'cta']} label="Button" />
          <Lines path={[...at, 'nav']} label="Menu, one per line" rows={3} />
        </Group>
        <Group title="What changes when a message is sent" part="change">
          <Picture path={[...at, 'photo2']} label="Second photo" width={1024} />
          <Words path={[...at, 'words2']} />
          <Text path={[...at, 'news']} label="Offer strip at the top" />
          <Text path={[...at, 'hours']} label="Extra line" />
          {([['news', 'Asks for the offer strip'], ['photo', 'Asks for the second photo'], ['hours', 'Asks for the extra line'], ['button', 'Asks for a Call now button']] as const).map(([k, label]) => (
            <div key={k} className="gcp-pair">
              <Text path={[...at, 'requests', k, 0]} label={label} />
              <Text path={[...at, 'requests', k, 1]} label="Your reply" />
            </div>
          ))}
        </Group>
        <Group title="Customer chat" note="The two bubbles over the site near the top of the homepage." part="step3">
          <Text path={[...at, 'chat', 0]} label="Customer says" />
          <Text path={[...at, 'chat', 1]} label="Business replies" />
        </Group>
      </div>
    </>
  );
}

/* ---- Lists ---- */

function Colour({ path }: { path: Path }) {
  const { data, set } = useAdmin();
  const value = (data.projects[path[1] as number]?.colour ?? '#0b1a45') as string;
  return (
    <div className="gcp-field"><label htmlFor="backdrop">Background behind it</label>
      <span className="gcp-colour"><input id="backdrop" type="color" value={value} onChange={(e) => set([...path, 'colour'], e.target.value)} /><code>{value}</code></span>
    </div>
  );
}

export const Websites = () => (
  <Collection<ProjectItem> name="projects" noun="website" add="Add website" title={(p) => p.name} sub={(p) => p.category} thumb={(p) => p.screenshot}
    cut={{ after: 4, text: 'Below this line: only on the Work page' }}
    make={(id) => ({ id, order: 0, name: '', category: '', screenshot: '', phone: '', colour: '#bccbe4', url: 'https://', featured: false })}
    look={(p) => (p ? ['/work', 'work-grid'] : ['/', 'reel'])}>
    {(path) => (
      <>
        <Text path={[...path, 'name']} label="Name" />
        <Text path={[...path, 'category']} label="Kind" placeholder="E-commerce Store" />
        <Text path={[...path, 'url']} label="Link" mode="url" clean={(v) => v.trim()} />
        <Picture path={[...path, 'screenshot']} label="Desktop picture" width={1440} hint="A wide screenshot, 1440 × 900 is ideal." />
        <Picture path={[...path, 'phone']} label="Phone picture" width={640} tall hint="Shown to visitors on phones. Take it on your own phone." />
        <Colour path={path} />
      </>
    )}
  </Collection>
);

export const Plans = () => (
  <Collection<PricingPlan> name="plans" noun="plan" add="Add plan" title={(p) => p.name} sub={(p) => `${p.price} ${p.period}`}
    make={(id) => ({ id, index: '', name: '', subtitle: '', price: '₹', period: 'per month', features: [] })} look={() => ['/pricing', 'plans']}>
    {(path) => (
      <>
        <div className="gcp-two"><Text path={[...path, 'price']} label="Price" /><Text path={[...path, 'period']} label="Per" /></div>
        <Text path={[...path, 'name']} label="Name" />
        <Text path={[...path, 'subtitle']} label="Who it is for" />
        <Lines path={[...path, 'features']} label="What is included, one per line" rows={6} />
        <p className="gcp-note">The calculator, WhatsApp messages and Google title follow this price. Answers under Questions and blog posts that mention a price do not, so check those too.</p>
      </>
    )}
  </Collection>
);

function PostBody({ path }: { path: Path }) {
  const { data, set } = useAdmin();
  const post = data.posts[path[1] as number];
  const text = post?.content.join(' ') ?? '';
  useEffect(() => {
    if (!post?.id.startsWith('new-')) return;
    const time = `${Math.max(1, Math.round(text.split(/\s+/).length / 200))} min read`;
    if (time !== post.readTime) set([...path, 'readTime'], time);
  });
  return <Lines path={[...path, 'content']} label="Post" rows={16} gap={'\n\n'} hint="Press Enter for a new paragraph." />;
}

export const Blog = () => (
  <Collection<ArticleItem> name="posts" noun="post" add="Write a post" title={(p) => p.title} sub={(p) => `${p.category}, ${p.readTime}`} thumb={(p) => p.image}
    make={(id) => ({ id, order: 0, title: '', category: 'Business', readTime: '1 min read', date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), image: '', excerpt: '', content: [] })}
    look={(p) => (p ? [`/blog/${p.id}`] : ['/blog'])}>
    {(path) => (
      <>
        <Text path={[...path, 'title']} label="Title" rows={2} />
        <Picture path={[...path, 'image']} label="Cover" width={1120} />
        <Text path={[...path, 'excerpt']} label="Summary" rows={3} hint="Shows on the blog page." />
        <PostBody path={path} />
        <div className="gcp-two"><Text path={[...path, 'category']} label="Topic" /><Text path={[...path, 'readTime']} label="Reading time" /></div>
      </>
    )}
  </Collection>
);

export function Questions() {
  const { data, set } = useAdmin();
  const picks = data.site.home.faqPicks;
  return (
    <>
      <p className="gcp-note">The star puts a question on the homepage too.</p>
      <Collection<FaqItem> name="faqs" noun="question" add="Add question" title={(f) => f.question} make={(id) => ({ id, question: '', answer: '' })}
        look={() => ['/faq']}
        extra={(f) => {
          const on = picks.includes(f.id);
          return <button type="button" className="gcp-icon" aria-pressed={on} aria-label={`Show "${f.question}" on the homepage`} onClick={() => set(['site', 'home', 'faqPicks'], on ? picks.filter((p) => p !== f.id) : [...picks, f.id])}><Star size={17} fill={on ? 'currentColor' : 'none'} /></button>;
        }}>
        {(path) => <><Text path={[...path, 'question']} label="Question" rows={2} /><Text path={[...path, 'answer']} label="Answer" rows={6} /></>}
      </Collection>
    </>
  );
}

/* ---- Other pages, contact ---- */

const PAGES = [['work', 'Work'], ['pricing', 'Pricing'], ['about', 'About'], ['blog', 'Blog'], ['faq', 'FAQ'], ['terms', 'Terms']] as const;

export function Pages() {
  const { data } = useAdmin();
  return (
    <>
      {PAGES.map(([id, label]) => (
        <Group key={id} title={`${label} page`} page={`/${id}`}>
          <Text path={['site', 'pages', id, 'title']} label="Heading" />
          <Text path={['site', 'pages', id, 'intro']} label="Text under it" rows={2} />
          {id === 'about' && data.site.about.facts.map((_, i) => <Pair key={i} path={['site', 'about', 'facts', i]} n={i + 1} />)}
          {id === 'about' && <Text path={['site', 'about', 'officeTitle']} label="Heading above the map" />}
        </Group>
      ))}
      <h2 className="gcp-sub">Terms, point by point</h2>
      <Collection<TermItem> name="terms" noun="point" add="Add point" title={(t) => t.title} make={(id) => ({ id, title: '', body: '' })} look={() => ['/terms']}>
        {(path) => <><Text path={[...path, 'title']} label="Heading" /><Text path={[...path, 'body']} label="Text" rows={8} /></>}
      </Collection>
    </>
  );
}

export function Contact() {
  const { data } = useAdmin();
  const at: Path = ['site', 'contact'];
  const shown = showPhone(data.site.contact.whatsapp);
  return (
    <>
      <Group title="WhatsApp" part="foot">
        <Text path={[...at, 'whatsapp']} label="Number with country code" mode="numeric" clean={(v) => v.replace(/\D/g, '')} hint={shown ? `Shows as ${shown}. Every WhatsApp button uses it.` : 'Digits only, starting with the country code: 91 for India.'} />
        <Text path={[...at, 'hello']} label="Message visitors send you" rows={3} />
      </Group>
      <Group title="Office and social" page="/about" part="office">
        <Text path={[...at, 'address']} label="Full address" rows={2} />
        <Text path={[...at, 'shortAddress']} label="Short address, bottom of every page" />
        <Text path={[...at, 'mapSearch']} label="What to search on Google Maps" />
        <Text path={[...at, 'instagram']} label="Instagram link" mode="url" clean={(v) => v.trim()} />
      </Group>
    </>
  );
}

/* ---- Publishing ---- */

export function Publishing({ token, onToken, onLoad, onDiscard, count }: {
  token: string; onToken: (v: string, remember: boolean) => void; onLoad: (c: Partial<Content>, from: string) => void; onDiscard: () => void; count: number;
}) {
  const { data, say } = useAdmin();
  const [value, setValue] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [versions, setVersions] = useState<Version[] | null>(null);
  const [failed, setFailed] = useState('');

  useEffect(() => {
    if (!token) return;
    let gone = false;
    listVersions(token).then((v) => { if (!gone) setVersions(v); }, (e: Error) => { if (!gone) setFailed(e.message); });
    return () => { gone = true; };
  }, [token]);

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ savedAt: new Date().toISOString(), ...data }, null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: 'globalcloudshift-backup.json' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <>
      <section className="gcp-group">
        <h2>GitHub {token ? 'is connected' : 'connection'}</h2>
        {token ? (
          <>
            <p className="gcp-note">Publish saves to {REPO}, and Hostinger puts it online.</p>
            <button type="button" className="gcp-btn" onClick={() => onToken('', false)}>Disconnect this browser</button>
          </>
        ) : (
          <form onSubmit={(e) => {
            e.preventDefault();
            setBusy(true);
            checkToken(value.trim()).then(() => { onToken(value.trim(), remember); say('Connected. You can publish now.'); }, (err: Error) => say(err.message, true)).finally(() => setBusy(false));
          }}>
            <ol className="gcp-steps">
              <li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener noreferrer">GitHub, new token</a></li>
              <li>Repository access: Only select repositories, then <b>aura-studio</b></li>
              <li>Permissions: Contents, <b>Read and write</b></li>
              <li>Create it, copy it and paste it here</li>
            </ol>
            <div className="gcp-field"><label htmlFor="token">GitHub token</label><input id="token" type="password" autoComplete="off" required value={value} onChange={(e) => setValue(e.target.value)} /></div>
            <label className="gcp-tick"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember on this device. Only tick this on your own.</label>
            <button type="submit" className="gcp-btn is-main" disabled={busy}>{busy ? 'Checking…' : 'Connect'}</button>
          </form>
        )}
      </section>
      <section className="gcp-group">
        <h2>Earlier versions</h2>
        <p className="gcp-note">Bring one back into your draft, look at it, then publish.</p>
        {!token && <p>Connect GitHub to see them.</p>}
        {token && !versions && !failed && <p>Loading…</p>}
        {failed && <p role="alert">{failed}</p>}
        <ul className="gcp-versions">
          {versions?.map((v) => (
            <li key={v.sha}>
              <span><b>{new Date(v.date).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</b><small>{v.text}</small></span>
              <button type="button" className="gcp-btn" onClick={() => readVersion(token, v.sha).then((c) => onLoad(c, 'Earlier version'), (e: Error) => say(e.message, true))}>Bring back</button>
            </li>
          ))}
        </ul>
      </section>
      <section className="gcp-group">
        <h2>Backup file</h2>
        <div className="gcp-line">
          <button type="button" className="gcp-btn" onClick={save}><Download size={17} />Download</button>
          <label className="gcp-btn"><Upload size={17} />Load a file
            <input type="file" accept="application/json" onChange={async (e) => {
              const input = e.target, file = input.files?.[0];
              if (!file) return;
              try {
                const found = readBackup(JSON.parse(await file.text()));
                if (!Object.keys(found).length) throw new Error();
                onLoad(found, 'Backup');
              } catch { say('This is not a backup from this admin panel.', true); }
              input.value = '';
            }} />
          </label>
          <button type="button" className="gcp-btn is-red" disabled={!count} onClick={onDiscard}>Throw away my changes</button>
        </div>
      </section>
    </>
  );
}

