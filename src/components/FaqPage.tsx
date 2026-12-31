import { Plus } from 'lucide-react';
import { FAQS, SITE, type FaqItem } from '../data/content';
import { fill } from '../lib/site';

export function Faqs({ items }: { items: FaqItem[] }) {
  return (
    <div className="faqs">
      {items.map((f) => (
        <details key={f.id}>
          <summary>{f.question}<Plus size={22} aria-hidden="true" /></summary>
          <p>{fill(f.answer)}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqPage() {
  return (
    <main>
      <header className="page-head"><div className="wrap">
        <h1>{SITE.pages.faq.title}</h1>
        <p>{fill(SITE.pages.faq.intro)}</p>
      </div></header>
      <div className="wrap page-body narrow"><Faqs items={FAQS} /></div>
    </main>
  );
}
