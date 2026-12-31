import { useEffect, useRef, useState } from 'react';
import { FAQS } from '../data/faqs';
import type { AppRoute } from './Navbar';
import { Faqs } from './FaqPage';
import { Plans } from './Plans';
import { Stage } from './Stage';
import { WorkReel } from './Work';
import { ChangeDemo } from './ChangeDemo';
import { Worth } from './Worth';
import { KINDS, type Kind } from './Mock';

const JOURNEY = [
  ['Say hello on WhatsApp', 'Tell us what you sell and which plan looks right.'],
  ['Send your material', 'Logo, photos and a few lines of text are enough to begin.'],
  ['Your site goes live', '3 to 5 business days for portfolio and business sites, 5 to 10 for stores.'],
  ['We look after it', 'Hosting stays on, and small changes are a message away.'],
];

/** The logo's ribbon again: it draws itself as you scroll past the steps. */
function Journey() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--drawn', String(Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.25)))));
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    draw();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
  return (
    <section className="journey">
      <div className="wrap">
        <h2>From first message to live site</h2>
        <div ref={box} className="journey-box">
          <svg className="journey-wide" viewBox="0 0 1200 300" fill="none" aria-hidden="true">
            <defs><linearGradient id="jg" x1="0" x2="1200" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#0a3dff" /><stop offset="1" stopColor="#05c07a" /></linearGradient></defs>
            <path pathLength="1" stroke="url(#jg)" strokeWidth="30" strokeLinecap="round"
              d="M20 190 C70 60 190 40 250 130 S330 270 400 190 S480 40 580 110 S660 270 730 190 S820 50 910 120 S1000 260 1070 180 S1130 90 1180 60" />
          </svg>
          <ol>{JOURNEY.map(([t, b]) => <li key={t}><h3>{t}</h3><p>{b}</p></li>)}</ol>
        </div>
      </div>
    </section>
  );
}

const PICKS = ['faq-4', 'faq-5', 'faq-6', 'faq-14', 'faq-18', 'faq-15'];

/** Links like /?for=Sharma+Dental&type=business open the page with that business already on the sample site. */
function fromLink(): { name: string; kind: Kind } {
  const q = new URLSearchParams(location.search);
  const type = q.get('type') ?? '';
  return { name: (q.get('for') ?? '').trim().slice(0, 28), kind: type in KINDS ? (type as Kind) : 'store' };
}

export function HomePage({ onNavigate }: { onNavigate: (r: AppRoute) => void }) {
  const [link] = useState(fromLink);
  const [name, setName] = useState(link.name);
  const [kind, setKind] = useState(link.kind);
  const picked = PICKS.map((id) => FAQS.find((f) => f.id === id)).filter((f) => !!f);
  return (
    <main>
      <Stage visitor={{ name, kind, setName, setKind, invited: !!link.name && name === link.name }} />
      <WorkReel />
      <ChangeDemo kind={kind} name={name} />
      <section className="on-ink pricing-home">
        <div className="wrap"><h2>Pick a plan, change it later</h2><Plans /></div>
      </section>
      <Worth plan={KINDS[kind].plan} name={name} />
      <Journey />
      <section className="asks">
        <div className="wrap asks-grid">
          <div>
            <h2>Before you message us</h2>
            <button type="button" className="btn btn-line" onClick={() => onNavigate('faq')}>Read all {FAQS.length} answers</button>
          </div>
          <Faqs items={picked.length ? picked : FAQS.slice(0, 6)} />
        </div>
      </section>
    </main>
  );
}
