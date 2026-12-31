import { useState, type CSSProperties } from 'react';
import { MessageCircle } from 'lucide-react';
import { PLANS, SITE } from '../data/content';
import { wa } from '../lib/site';

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const amount = (price: string) => Number(price.replace(/[^\d]/g, ''));

/** Slider positions, spaced the way prices feel rather than evenly. */
const STEPS = [200, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 7500, 10000, 15000, 20000];

export function Worth({ plan: startPlan, name }: { plan: string; name: string }) {
  const [at, setAt] = useState(6);
  const [picked, setPicked] = useState<string | null>(null);
  const plans = PLANS.filter((p) => amount(p.price) > 0);
  const plan = plans.find((p) => p.id === (picked ?? startPlan)) ?? plans[0];
  if (!plan) return null;
  const worth = STEPS[at];
  const need = Math.max(1, Math.ceil(amount(plan.price) / worth));
  const typed = name.trim();
  return (
    <section className="worth">
      <div className="wrap worth-grid">
        <div>
          <h2>{SITE.home.worthTitle}</h2>
          <label htmlFor="worth">One new customer brings you about <b>{rupees(worth)}</b></label>
          <input id="worth" type="range" min={0} max={STEPS.length - 1} value={at} aria-valuetext={rupees(worth)}
            style={{ '--fill': at / (STEPS.length - 1) } as CSSProperties} onChange={(e) => setAt(Number(e.target.value))} />
          <div className="worth-plans" role="group" aria-label="Plan">
            {plans.map((p) => <button key={p.id} type="button" aria-pressed={p.id === plan.id} aria-label={`${p.name}, ${p.price}`} onClick={() => setPicked(p.id)}>{p.price}</button>)}
          </div>
          <p className="worth-plan">{plan.name}, {plan.price} {plan.period}</p>
        </div>
        <div className="worth-out">
          <p className="worth-answer" aria-live="polite"><b>{need}</b><span>{need === 1 ? 'customer a month covers it' : 'customers a month cover it'}</span></p>
          <div className="worth-month" aria-hidden="true">
            {Array.from({ length: 30 }, (_, i) => <i key={i} data-on={i < need} style={{ transitionDelay: `${Math.min(i, need) * 18}ms` }} />)}
          </div>
          <p>Out of 30 days. This counts sales, before your own costs.</p>
          <a className="btn btn-dark" target="_blank" rel="noopener noreferrer"
            href={wa(`Hi! ${typed ? `Main "${typed}" se hoon. ` : ''}${plan.name} (${plan.price} ${plan.period}) ke baare mein baat karni hai.`)}>
            <MessageCircle size={18} />Talk about this plan
          </a>
        </div>
      </div>
    </section>
  );
}
