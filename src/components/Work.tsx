import { useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { asset } from '../lib/site';
import { SmartImage } from './Skeleton';

const ordered = [...PROJECTS].sort((a, b) => a.order - b.order);

function Site({ p, eager }: { p: ProjectItem; eager?: boolean }) {
  return (
    <a className="site" href={p.url} target="_blank" rel="noopener noreferrer">
      <span className="site-shot"><SmartImage src={asset(p.screenshot)} alt={`${p.name} homepage`} loading={eager ? 'eager' : 'lazy'} /></span>
      <span className="site-label">
        <span><b>{p.name}</b>{p.category}</span>
        <span className="site-open">Open site<ArrowUpRight size={18} aria-hidden="true" /></span>
      </span>
    </a>
  );
}

export function WorkRail({ onAll }: { onAll: () => void }) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (dir: number) => {
    const el = rail.current!;
    el.scrollBy({ left: dir * (el.firstElementChild as HTMLElement).offsetWidth, behavior: 'smooth' });
  };
  return (
    <section className="work" aria-labelledby="work-title">
      <div className="wrap work-head">
        <h2 id="work-title">Open one and click around</h2>
        <p>These are demo sites for made-up brands. Every link opens a real, working website.</p>
        <div className="work-nav">
          <button type="button" aria-label="Previous site" onClick={() => move(-1)}><ArrowLeft size={20} /></button>
          <button type="button" aria-label="Next site" onClick={() => move(1)}><ArrowRight size={20} /></button>
          <button type="button" className="btn btn-line" onClick={onAll}>See all {ordered.length}</button>
        </div>
      </div>
      <div ref={rail} className="rail" tabIndex={0} role="group" aria-label="Demo websites">
        {ordered.map((p, i) => <Site key={p.id} p={p} eager={i === 0} />)}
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
      <div className="wrap work-grid">{ordered.map((p, i) => <Site key={p.id} p={p} eager={i < 2} />)}</div>
    </main>
  );
}
