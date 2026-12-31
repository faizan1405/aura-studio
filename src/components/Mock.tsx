import { Lock } from 'lucide-react';
import { SITE } from '../data/content';
import { asset } from '../lib/site';

export type Kind = 'store' | 'business' | 'portfolio';
export type Change = 'news' | 'photo' | 'hours' | 'button';

/** The three kinds of site a visitor can try. `plan` matches an id in content/pricing.json; the words and photos live in content/site.json. */
export const KINDS: Record<Kind, { label: string; plan: string; ask: string }> = {
  store: { label: 'Online store', plan: 'ecommerce-basic', ask: 'online store' },
  business: { label: 'Business site', plan: 'business-informative', ask: 'business website' },
  portfolio: { label: 'Portfolio', plan: 'portfolio', ask: 'portfolio website' },
};

const SHELF = [
  ['Indigo cushion', '₹890', '80% 26%'],
  ['Brass urli', '₹2,450', '84% 71%'],
  ['Clay vase', '₹1,290', '100% 55%'],
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbusiness';

export function Mock({ kind, name, on }: { kind: Kind; name: string; on: ReadonlySet<Change> }) {
  const info = SITE.samples[kind];
  const shown = name.trim() || info.sample;
  return (
    <div className={`mock mock-${kind}${(on.has('photo') ? info.words2 : info.words) === 'dark' ? ' has-dark-words' : ''}`}>
      <div className="mock-bar">
        <span className="mock-url"><Lock size={11} aria-hidden="true" />{slug(shown).slice(0, 28)}.com</span>
      </div>
      <div className="mock-page">
        <img key={info.photo} className="mock-photo" src={asset(info.photo)} alt="" />
        {on.has('photo') && <img className="mock-photo mock-photo-2" src={asset(info.photo2)} alt="" />}
        <p className="mock-offer" data-on={on.has('news')}>{info.news}</p>
        <div className="mock-nav">
          <b>{shown}</b>
          <span>{info.nav.map((n, i) => <i key={i}>{n}</i>)}</span>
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
