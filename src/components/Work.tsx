import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { asset, calm } from '../lib/site';
import { SmartImage } from './Skeleton';

const ordered = [...PROJECTS].sort((a, b) => a.order - b.order);
/** The homepage reel shows the first four sites by order. */
const reel = ordered.slice(0, 4);

/** Backdrop for each site, and whether the text on it is light. Unknown sites take the last one. */
const BACKDROPS: Record<string, [string, boolean]> = {
  'gcs-ecommerce': ['#ffd2bd', false],
  'gcs-3d': ['#bccbe4', false],
  'gcs-portfolio': ['#5a3b52', true],
  'gcs-business': ['#0b1a45', true],
};
const PHONE_SHOTS = new Set(Object.keys(BACKDROPS));
const backdrop = (p: ProjectItem) => BACKDROPS[p.id] ?? (['#0b1a45', true] as [string, boolean]);
const phoneShot = (p: ProjectItem) => (PHONE_SHOTS.has(p.id) ? asset(`/screenshots/phone/${p.id}.webp`) : asset(p.screenshot));

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Scroll down, and the four sites travel sideways, each one turning to face you as it arrives. */
export function WorkReel() {
  const track = useRef<HTMLElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [live] = useState(() => !calm());
  const [at, setAt] = useState(0);
  const last = reel.length - 1;

  useEffect(() => {
    if (!live) return;
    const root = track.current!, box = pane.current!, row = strip.current!;
    const panels = [...row.children] as HTMLElement[];
    const colours = reel.map((p) => rgb(backdrop(p)[0]));
    let raf = 0, p = -1, target = 0, seen = false;
    const read = () => {
      const r = root.getBoundingClientRect();
      target = clamp(-r.top / (r.height - box.clientHeight));
    };
    const tick = () => {
      raf = 0;
      p = p < 0 ? target : p + (target - p) * 0.16;
      if (Math.abs(target - p) < 0.0005) p = target;
      // Each site rests for a moment before the next one comes in.
      const raw = p * (last + 0.5) - 0.25;
      const i = Math.max(0, Math.min(last, Math.floor(raw)));
      const f = raw <= 0 ? 0 : Math.min(last, i + smooth((raw - i - 0.18) / 0.64));
      row.style.transform = `translate3d(${(-f * 100).toFixed(3)}%,0,0)`;
      panels.forEach((el, n) => el.style.setProperty('--d', Math.max(-1, Math.min(1, n - f)).toFixed(4)));
      const a = Math.floor(f), b = Math.min(last, a + 1), k = f - a;
      box.style.backgroundColor = `rgb(${colours[a].map((c, n) => Math.round(c + (colours[b][n] - c) * k))})`;
      box.style.setProperty('--at', String(f / Math.max(1, last)));
      setAt(Math.round(f));
      if (seen && p !== target) raf = requestAnimationFrame(tick);
    };
    const wake = () => { read(); if (seen && !raf) raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { rootMargin: '20% 0px' });
    io.observe(root);
    read(); tick();
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      removeEventListener('scroll', wake); removeEventListener('resize', wake);
    };
  }, [live, last]);

  const goTo = (i: number, behavior: ScrollBehavior = 'smooth') => {
    if (!live) { (strip.current!.children[i] as HTMLElement).scrollIntoView({ inline: 'start', block: 'nearest' }); return; }
    const el = track.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * clamp((i + 0.25) / (last + 0.5)), behavior });
  };

  return (
    <section ref={track} className={`reel${live ? '' : ' is-static'}`} style={live ? { height: `${100 + reel.length * 85}vh` } : undefined} aria-labelledby="work-title">
      <div ref={pane} className="reel-pane" data-light={live && backdrop(reel[at])[1]} style={{ backgroundColor: backdrop(reel[0])[0] }}>
        <div className="wrap reel-head">
          <h2 id="work-title">Open one and click around</h2>
          <div className="reel-tabs">
            {reel.map((p, i) => (
              <button key={p.id} type="button" aria-label={`Show ${p.name}`} aria-current={at === i} onClick={() => goTo(i)}><span>{p.name}</span></button>
            ))}
          </div>
        </div>
        <div ref={strip} className="reel-strip">
          {reel.map((p, i) => (
            <a key={p.id} className="reel-site" href={p.url} target="_blank" rel="noopener noreferrer"
              onFocus={(e) => { if (live && e.currentTarget.matches(':focus-visible') && at !== i) goTo(i, 'auto'); }}>
              <span className="reel-desk"><img src={asset(p.screenshot)} alt={`${p.name} website`} width={1440} height={900} loading="lazy" decoding="async" /></span>
              <span className="reel-phone"><img src={phoneShot(p)} alt="" width={640} height={1313} loading="lazy" decoding="async" /></span>
              <span className="reel-text">
                <b>{p.name}</b>
                <span>{p.category}, demo</span>
                <em>Open site<ArrowUpRight size={20} aria-hidden="true" /></em>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WorkPage() {
  return (
    <main>
      <header className="page-head"><div className="wrap">
        <h1>Sites you can open</h1>
        <p>Demo websites for made-up brands, each one live. Pick the kind closest to your business and see how it feels on your phone.</p>
      </div></header>
      <div className="wrap work-grid">
        {ordered.map((p, i) => (
          <a key={p.id} className="site" href={p.url} target="_blank" rel="noopener noreferrer">
            <span className="site-shot"><SmartImage src={asset(p.screenshot)} alt={`${p.name} homepage`} loading={i < 2 ? 'eager' : 'lazy'} /></span>
            <span className="site-label">
              <span><b>{p.name}</b>{p.category}</span>
              <span className="site-open">Open site<ArrowUpRight size={18} aria-hidden="true" /></span>
            </span>
          </a>
        ))}
      </div>
    </main>
  );
}
