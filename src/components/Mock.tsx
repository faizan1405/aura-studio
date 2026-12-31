import { Lock } from 'lucide-react';
import { asset } from '../lib/site';

export type Kind = 'store' | 'business' | 'portfolio';

/** The three starting points a visitor can try. `plan` matches an id in content/pricing.json. */
export const KINDS: Record<Kind, { label: string; plan: string; sample: string; ask: string; news: string; chat: string[] }> = {
  store: { label: 'Online store', plan: 'ecommerce-basic', sample: 'Rangrez Home', ask: 'online store', news: 'Diwali offer: 20% off this week', chat: ['Hi, is the brass urli in stock?', 'Yes! Shall I pack one for you?'] },
  business: { label: 'Business site', plan: 'business-informative', sample: 'Neem Dental', ask: 'business website', news: 'Open this Sunday, 10 am to 2 pm', chat: ['Hi, any slot free tomorrow?', 'Yes, 5:30 pm. Shall I book it?'] },
  portfolio: { label: 'Portfolio', plan: 'portfolio', sample: 'Naina Kapoor', ask: 'portfolio website', news: 'New series: blue houses at dusk', chat: ['Hi, are you free on 14 February?', 'I am! Tell me about the shoot.'] },
};

const COPY = {
  store: { nav: ['Cushions', 'Brass', 'Pottery'], line: 'Handmade things for a lived-in home.', cta: 'Shop the collection' },
  business: { nav: ['Treatments', 'Doctors', 'Visit us'], line: 'Gentle dental care, open till 9 pm.', cta: 'Book a visit' },
  portfolio: { nav: ['Travel', 'Portraits', 'Contact'], line: 'Photographs of old towns after dark.', cta: 'See the work' },
};

const SHELF = [
  ['Indigo cushion', '₹890', '80% 26%'],
  ['Brass urli', '₹2,450', '84% 71%'],
  ['Clay vase', '₹1,290', '100% 55%'],
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbusiness';

export function Mock({ kind, name, offer }: { kind: Kind; name: string; offer: boolean }) {
  const copy = COPY[kind];
  const shown = name.trim() || KINDS[kind].sample;
  return (
    <div className={`mock mock-${kind}`}>
      <div className="mock-bar">
        <span className="mock-url"><Lock size={11} aria-hidden="true" />{slug(shown).slice(0, 28)}.com</span>
      </div>
      <div className="mock-page">
        <img key={kind} className="mock-photo" src={asset(`/mock/${kind}.webp`)} alt="" />
        <p className="mock-offer" data-on={offer}>{KINDS[kind].news}</p>
        <div className="mock-nav">
          <b>{shown}</b>
          <span>{copy.nav.map((n) => <i key={n}>{n}</i>)}</span>
        </div>
        <div className="mock-hero">
          <strong style={{ fontSize: `${Math.max(5, Math.min(11.5, 100 / Math.max(8, shown.length)))}cqw` }}>{shown}</strong>
          <p>{copy.line}</p>
          <em>{copy.cta}</em>
        </div>
        {kind === 'store' && (
          <div className="mock-shelf">
            {SHELF.map(([title, price, at]) => (
              <div key={title}>
                <span style={{ backgroundImage: `url(${asset('/mock/store.webp')})`, backgroundPosition: at }} />
                <small>{title}<b>{price}</b></small>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
