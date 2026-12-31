import { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { PLANS } from '../data/pricing';
import { WA_HELLO, wa } from '../lib/site';
import { KINDS, Mock, type Kind } from './Mock';
import { Mark } from './Mark';
import type { Box } from '../scene/ribbon';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const STEP_STARTS = [0.25, 0.45, 0.63, 0.81];

const STEPS = [
  { title: 'We design it around your business', body: 'You send a logo, some photos and a few lines about what you do. We turn them into a site that looks like yours.' },
  { title: 'We keep it online and up to date', body: 'Hosting, the security certificate and monthly changes are part of the plan. New offer this week? Message us and we put it up.' },
  { title: 'Customers reach you on WhatsApp', body: 'One tap on your site opens a chat with you, with the product or service already typed in.' },
];

function canUse3D() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

export function Stage({ onPricing }: { onPricing: () => void }) {
  const track = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloudSlot = useRef<HTMLDivElement>(null);
  const frameSlot = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(canUse3D);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<Kind>('store');
  const [name, setName] = useState('');

  useEffect(() => {
    if (!live) return;
    let stop = false;
    let cleanup = () => {};
    import('../scene/ribbon').then(({ createRibbon }) => {
      if (stop || !canvas.current || !track.current || !sticky.current) return;
      const small = innerWidth < 800;
      let ribbon: ReturnType<typeof createRibbon>;
      try {
        ribbon = createRibbon(canvas.current, small);
      } catch {
        setLive(false);
        return;
      }
      const root = track.current, pane = sticky.current;
      let p = -1, target = 0, raf = 0, shown = -1, seen = true;
      let mx = 0, my = 0, tx = 0, ty = 0;
      let cloud: Box, frame: Box, bar = 0;
      const start = performance.now();

      const place = (el: HTMLElement): Box => {
        // offset* ignores transforms, so the boxes stay put while the page animates.
        let x = 0, y = 0, n: HTMLElement | null = el;
        while (n && n !== pane) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
        return { x, y, w: el.offsetWidth, h: el.offsetHeight };
      };
      const measure = () => {
        if (!cloudSlot.current || !frameSlot.current) return;
        cloud = place(cloudSlot.current);
        frame = place(frameSlot.current);
        bar = frameSlot.current.querySelector<HTMLElement>('.mock-bar')!.offsetHeight;
        ribbon.resize(pane.clientWidth, pane.clientHeight);
      };
      const read = () => {
        const r = root.getBoundingClientRect();
        target = clamp(-r.top / (r.height - pane.clientHeight));
      };
      const tick = (now: number) => {
        raf = 0;
        if (!seen) return;
        p = p < 0 ? target : p + (target - p) * 0.14;
        if (Math.abs(target - p) < 0.0004) p = target;
        const morph = range(p, 0.03, 0.25);
        if (morph < 1 || shown !== p) {
          tx += (mx - tx) * 0.06; ty += (my - ty) * 0.06;
          const time = (now - start) / 1000;
          ribbon.draw({
            morph, cloud, frame, bar, time,
            tiltY: Math.sin(time * 0.5) * 0.22 + tx * 0.35,
            tiltX: Math.sin(time * 0.37) * 0.07 + ty * 0.22,
          });
        }
        if (shown !== p) {
          shown = p;
          pane.style.setProperty('--shift', String(range(p, 0.07, 0.2)));
          pane.style.setProperty('--hero', String(1 - range(p, 0.02, 0.09)));
          pane.style.setProperty('--open', String(range(p, 0.22, 0.27)));
          pane.style.setProperty('--build', String(range(p, 0.25, 0.38)));
          setStep(STEP_STARTS.filter((s) => p >= s).length);
        }
        raf = requestAnimationFrame(tick);
      };
      const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5;
      };
      const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { read(); wake(); } });
      const ro = new ResizeObserver(() => { if (stop) return; measure(); read(); shown = -1; wake(); });
      io.observe(root);
      ro.observe(pane);
      ro.observe(frameSlot.current!);
      addEventListener('scroll', read, { passive: true });
      addEventListener('pointermove', onMove, { passive: true });
      measure(); read(); wake();
      setReady(true);
      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect(); ro.disconnect();
        removeEventListener('scroll', read);
        removeEventListener('pointermove', onMove);
        ribbon.dispose();
      };
    });
    return () => { stop = true; cleanup(); };
  }, [live]);

  const goToStep = (i: number) => {
    const el = track.current!;
    if (!live) return document.getElementById('try')?.scrollIntoView();
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + (el.offsetHeight - innerHeight) * (STEP_STARTS[i] + 0.09), behavior: 'smooth' });
  };

  const plan = PLANS.find((x) => x.id === KINDS[kind].plan) ?? PLANS[0];
  const typed = name.trim();
  const message = `Hi! Mujhe ${typed ? `"${typed}"` : 'apne business'} ke liye ${KINDS[kind].ask} chahiye. ${plan.price} per month wale plan ki details bhej dijiye.`;

  return (
    <section ref={track} className={`stage${live ? '' : ' is-static'}${ready ? ' is-ready' : ''}`} data-step={live ? step : 4}>
      <div ref={sticky} className="stage-pane">
        <div className="hero-copy" inert={live && step > 0}>
          <h1>Your website, by the month</h1>
          <div className="hero-side">
            <p>We design it, host it and keep it updated. Plans start at {PLANS[0].price} a month.</p>
            <div className="btns">
              <a className="btn btn-dark" href={WA_HELLO} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />Start on WhatsApp</a>
              <button type="button" className="btn btn-line" onClick={() => goToStep(3)}>Try it with your name</button>
            </div>
          </div>
        </div>
        <div ref={cloudSlot} className="cloud-slot"><Mark /></div>

        <canvas ref={canvas} className="stage-canvas" aria-hidden="true" />

        <div className="build">
          <div ref={frameSlot} className="frame">
            <div className="frame-clip"><Mock kind={kind} name={name} offer={!live || step >= 2} /></div>
            <div className="chat" aria-hidden="true">
              {KINDS[kind].chat.map((line) => <p key={line}>{line}</p>)}
            </div>
          </div>
          <div className="captions">
            {STEPS.map((s, i) => (
              <div key={s.title} className="caption" data-on={!live || step === i + 1}>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
              </div>
            ))}
            <form id="try" className="caption try" data-on={!live || step === 4} inert={live && step !== 4} onSubmit={(e) => { e.preventDefault(); open(wa(message), '_blank', 'noopener'); }}>
              <h2>Now put your name on it</h2>
              <label htmlFor="biz">Business name</label>
              <input id="biz" value={name} maxLength={28} autoComplete="organization" placeholder={KINDS[kind].sample} onChange={(e) => setName(e.target.value)} />
              <div className="kinds" role="group" aria-label="Kind of website">
                {(Object.keys(KINDS) as Kind[]).map((k) => (
                  <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{KINDS[k].label}</button>
                ))}
              </div>
              <p className="try-price"><b>{plan.price}</b> a month</p>
              <div className="btns">
                <a className="btn btn-white" href={wa(message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />Send this on WhatsApp</a>
                <button type="button" className="btn btn-line" onClick={onPricing}>See every plan</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
