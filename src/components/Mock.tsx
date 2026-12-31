import { Lock } from 'lucide-react';
import { asset } from '../lib/site';

export type Kind = 'store' | 'business' | 'portfolio';
export type Change = 'news' | 'photo' | 'hours' | 'button';

interface KindInfo {
  label: string;
  /** Matches an id in content/pricing.json. */
  plan: string;
  sample: string;
  ask: string;
  nav: string[];
  line: string;
  cta: string;
  news: string;
  hours: string;
  chat: [string, string];
  requests: Record<Change, [string, string]>;
}

/** The three kinds of site a visitor can try, with everything the sample shows. */
export const KINDS: Record<Kind, KindInfo> = {
  store: {
    label: 'Online store', plan: 'ecommerce-basic', sample: 'Rangrez Home', ask: 'online store',
    nav: ['Cushions', 'Brass', 'Pottery'], line: 'Handmade things for a lived-in home.', cta: 'Shop the collection',
    news: 'Diwali offer: 20% off this week', hours: 'Showroom open Sunday, 11 am to 8 pm',
    chat: ['Hi, is the brass urli in stock?', 'Yes! Shall I pack one for you?'],
    requests: {
      news: ['Diwali offer laga do, 20% off', 'Laga diya. Offer sabse upar hai.'],
      photo: ['Photo badlo, Diwali wali lagao', 'Nayi photo lag gayi.'],
      hours: ['Sunday ki timing bhi likh do', 'Likh di, 11 se 8.'],
      button: ['Button par "Call now" kar do', 'Kar diya. Ab button se call lagega.'],
    },
  },
  business: {
    label: 'Business site', plan: 'business-informative', sample: 'Neem Dental', ask: 'business website',
    nav: ['Treatments', 'Doctors', 'Visit us'], line: 'Gentle dental care, open till 9 pm.', cta: 'Book a visit',
    news: 'Free check-up camp this Saturday', hours: 'Now open Sunday, 10 am to 2 pm',
    chat: ['Hi, any slot free tomorrow?', 'Yes, 5:30 pm. Shall I book it?'],
    requests: {
      news: ['Saturday ko free check-up camp hai, laga do', 'Laga diya. Sabse upar dikh raha hai.'],
      photo: ['Naye room ki photo lagao', 'Nayi photo lag gayi.'],
      hours: ['Ab Sunday ko bhi khule hain', 'Likh diya, 10 se 2.'],
      button: ['Button par "Call now" kar do', 'Kar diya. Ab button se call lagega.'],
    },
  },
  portfolio: {
    label: 'Portfolio', plan: 'portfolio', sample: 'Naina Kapoor', ask: 'portfolio website',
    nav: ['Travel', 'Portraits', 'Contact'], line: 'Photographs of old towns after dark.', cta: 'See the work',
    news: 'New series: Banaras before sunrise', hours: 'Taking wedding bookings for February',
    chat: ['Hi, are you free on 14 February?', 'I am! Tell me about the shoot.'],
    requests: {
      news: ['Banaras wali series announce kar do', 'Kar di. Sabse upar dikh rahi hai.'],
      photo: ['Cover par Banaras ki photo lagao', 'Nayi cover photo lag gayi.'],
      hours: ['Likho ki February ki booking khuli hai', 'Likh diya.'],
      button: ['Button par "Call now" kar do', 'Kar diya. Ab button se call lagega.'],
    },
  },
};

const SHELF = [
  ['Indigo cushion', '₹890', '80% 26%'],
  ['Brass urli', '₹2,450', '84% 71%'],
  ['Clay vase', '₹1,290', '100% 55%'],
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbusiness';

export function Mock({ kind, name, on }: { kind: Kind; name: string; on: ReadonlySet<Change> }) {
  const info = KINDS[kind];
  const shown = name.trim() || info.sample;
  return (
    <div className={`mock mock-${kind}${on.has('photo') ? ' is-alt' : ''}`}>
      <div className="mock-bar">
        <span className="mock-url"><Lock size={11} aria-hidden="true" />{slug(shown).slice(0, 28)}.com</span>
      </div>
      <div className="mock-page">
        <img key={kind} className="mock-photo" src={asset(`/mock/${kind}.webp`)} alt="" />
        {on.has('photo') && <img className="mock-photo mock-photo-2" src={asset(`/mock/${kind}-2.webp`)} alt="" />}
        <p className="mock-offer" data-on={on.has('news')}>{info.news}</p>
        <div className="mock-nav">
          <b>{shown}</b>
          <span>{info.nav.map((n) => <i key={n}>{n}</i>)}</span>
        </div>
        <div className="mock-hero">
          <strong style={{ fontSize: `${Math.max(5, Math.min(11.5, 100 / Math.max(8, shown.length)))}cqw` }}>{shown}</strong>
          <p>{info.line}</p>
          {on.has('hours') && <p className="mock-hours">{info.hours}</p>}
          <em key={String(on.has('button'))} className={on.has('button') ? 'is-new' : ''}>{on.has('button') ? 'Call now' : info.cta}</em>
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
