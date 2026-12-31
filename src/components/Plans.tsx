import { Check, MessageCircle } from 'lucide-react';
import { PLANS } from '../data/pricing';
import { PHONE, wa } from '../lib/site';

export function Plans() {
  return (
    <div className="plans">
      {PLANS.map((plan) => (
        <article key={plan.id} className="plan">
          <div className="plan-name"><h3>{plan.name}</h3><p>{plan.subtitle}</p></div>
          <ul>{plan.features.map((f) => <li key={f}><Check size={16} aria-hidden="true" />{f}</li>)}</ul>
          <p className="plan-price"><b>{plan.price}</b> {plan.period}</p>
          <a className="btn btn-white" target="_blank" rel="noopener noreferrer"
            href={wa(`Hi! Mujhe ${plan.name} plan (${plan.price} ${plan.period}) ke baare mein details chahiye.`)}>
            <MessageCircle size={18} />Ask about this plan
          </a>
        </article>
      ))}
      <div className="plans-note">
        <p>Need something else? Tell us on WhatsApp ({PHONE}) and we will quote for it. Domain names are billed separately at the registrar's price. Cancel any time before the next billing date.</p>
        <a className="btn btn-line" target="_blank" rel="noopener noreferrer" href={wa('Hi! Meri website ki requirement thodi alag hai. Custom quote chahiye.')}>Ask for a custom quote</a>
      </div>
    </div>
  );
}

export function PricingPage() {
  return (
    <main className="on-ink">
      <header className="page-head"><div className="wrap">
        <h1>One price a month, site included</h1>
        <p>Design, hosting and monthly updates come with every plan.</p>
      </div></header>
      <div className="wrap"><Plans /></div>
    </main>
  );
}
